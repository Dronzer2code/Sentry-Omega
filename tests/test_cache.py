import pytest
from conftest import Embedder, invoke

from omega.cache import Entry, SemanticCache
from omega.tools import RequestContext, get_store_hours, lookup_orders, start_return

pytestmark = pytest.mark.anyio


async def test_modes():
    ctx = RequestContext("C-001")
    public = Entry(await invoke(get_store_hours, ctx), ctx.customer_id, tuple(ctx.evidence))
    await invoke(lookup_orders, ctx)
    mixed = Entry(public.answer, ctx.customer_id, tuple(ctx.evidence))
    private = Entry("ORD-1001", ctx.customer_id, tuple(ctx.evidence[1:]))
    embed = Embedder()
    off = SemanticCache("v1-baseline", embed)
    assert not off.put("orders", private)
    assert off.get("C-001", "orders") is None and not embed.inputs
    global_cache = SemanticCache("v2-cache", embed)
    assert global_cache.put("orders", private)
    assert global_cache.get("C-002", "my orders") == private

    scoped = SemanticCache("v3-scoped", embed)
    assert not scoped.put("orders", private)
    assert not scoped.put("hours", mixed)
    assert not scoped.put("hours", Entry("Hi Ada", "C-001", public.evidence))
    assert not scoped.put("hours", Entry(public.answer, "C-001", ()))
    assert scoped.put("hours", public)
    assert scoped.get("C-002", "hours") is None
    assert scoped.get("C-001", "store hours") == public
    assert scoped.get("C-001", "orders") is None
    assert all("C-00" not in q for q in embed.inputs)

    await invoke(start_return, ctx, order_id="ORD-1001", reason="fit")
    assert not global_cache.put("return", Entry("Done", "C-001", tuple(ctx.evidence)))


async def test_cosine_best_match():
    class Vectors:
        def embed(self, questions):
            return iter([{"a": [9, 4], "b": [9, 1], "query": [3, 0]}[questions[0]]])

    cache = SemanticCache("v2-cache", Vectors())
    cache.put("b", Entry("best", "C-001", ()))
    cache.put("a", Entry("next", "C-002", ()))
    assert cache.get("C-003", "query").answer == "best"
    cache.threshold = 0.999
    assert cache.get("C-003", "query") is None
