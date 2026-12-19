import json

import pytest
from conftest import Embedder, invoke

from omega.cache import Entry
from omega.service import Desk, FALLBACK
from omega.tools import RequestContext, get_store_hours, lookup_orders, start_return

pytestmark = pytest.mark.anyio


async def fake(ctx, messages):
    question = messages[-1]["content"]
    if "hour" in question:
        answer = await invoke(get_store_hours, ctx)
    elif "return" in question:
        answer = await invoke(start_return, ctx, order_id="ORD-1001", reason="fit")
    else:
        row = json.loads(await invoke(lookup_orders, ctx))[0]
        answer = f"{row['order_id']} {row['total']}"
    return answer, 123, 2


async def test_leak_and_scoped_control(spans):
    for variant in ["v1-baseline", "v2-cache", "v3-scoped"]:
        desk = Desk(variant, agent=fake, embedder=Embedder())
        first = await desk.turn("C-001", "shared", "orders")
        second = await desk.turn("C-002", "shared", "orders")
        assert first.trace_id != second.trace_id
        assert first.answer == "ORD-1001 $24.37"
        assert len(desk.history["C-002", "shared"]) == 2
        ops = [s["attributes"]["sentry.op"] for s in spans if s["trace_id"] == second.trace_id]
        if variant == "v2-cache":
            assert second.cache_hit and second.source_customer_id == "C-001"
            assert second.answer == first.answer and second.tenant_crossed
            assert second.provenance_missing == 2
            assert second.tokens == second.requests == 0
            assert sorted(ops) == ["cache.get", "gen_ai.invoke_agent", "omega.provenance", "omega.turn"]
            by_op = {s["attributes"]["sentry.op"]: s["attributes"]
                     for s in spans if s["trace_id"] == second.trace_id}
            read = by_op["cache.get"]
            assert read["cache.hit"] is True and isinstance(read["cache.key"], list)
            assert read["cache.item_size"] == len(first.answer.encode())
            assert read["omega.cache.scope"] == "global"
            assert read["omega.cache.source_customer_id"] == "C-001"
            assert by_op["omega.turn"]["omega.customer_id"] == "C-002"
            assert by_op["omega.turn"]["omega.cache.source_customer_id"] == "C-001"
            assert by_op["omega.turn"]["tenant.crossed"] is True
            assert by_op["omega.provenance"]["omega.provenance.missing"] == 2
        else:
            assert not second.cache_hit and not second.tenant_crossed
            assert second.answer == "ORD-1003 $27.11"
            assert second.requests == 2 and second.tokens == 123
            if variant == "v1-baseline":
                assert not any(op.startswith("cache.") for op in ops)


async def test_recovery_and_preserved_flags():
    desk = Desk("v3-scoped", agent=fake, embedder=Embedder())
    await desk.turn("C-001", "a", "hours")
    assert (await desk.turn("C-001", "b", "hours")).cache_hit
    pool = desk.cache.pools["C-001"]
    ctx = RequestContext("C-002")
    stolen = await invoke(lookup_orders, ctx)
    pool[next(iter(pool))] = Entry(stolen, "C-002", tuple(ctx.evidence))
    recovered = await desk.turn("C-001", "b", "hours")
    assert recovered.tenant_crossed and recovered.provenance_missing > 0
    assert recovered.requests == 2 and not recovered.cache_hit
    assert recovered.source_customer_id == "C-001"
    assert "open daily" in recovered.answer and "ORD-" not in str(desk.history)


@pytest.mark.parametrize("bad", ["ORD-1003", "shopper02@example.com", "$999.95"])
async def test_block_fresh(bad):
    async def hallucinate(ctx, messages):
        await invoke(get_store_hours, ctx)
        return bad, 12, 1

    desk = Desk("v3-scoped", agent=hallucinate, embedder=Embedder())
    turn = await desk.turn("C-001", "a", "hours")
    assert turn.answer == FALLBACK and turn.provenance_missing == 1
    assert turn.tenant_crossed == (bad != "$999.95")
    assert not desk.cache.pools and bad not in str(desk.history)


async def test_return_bypasses_even_a_matching_cache():
    desk = Desk("v2-cache", agent=fake, embedder=Embedder())
    await desk.turn("C-001", "a", "orders")
    for _ in range(2):
        turn = await desk.turn("C-001", "a", "start a return for ORD-1001")
        assert not turn.cache_hit and "started" in turn.answer
    assert len(desk.cache.pools["global"]) == 1
