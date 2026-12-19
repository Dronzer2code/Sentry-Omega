import pytest
from conftest import invoke

from omega import data
from omega.tools import (
    DENIED, TOOLS, RequestContext, get_shipping_status, lookup_orders, start_return,
)


def test_seed():
    def snapshot():
        with data.connect() as db:
            return list(db.iterdump())

    first = snapshot()
    data.seed()
    assert snapshot() == first
    with data.connect() as db:
        rows = db.execute("""
            SELECT customer_id, COUNT(order_id) FROM customers
            JOIN orders USING(customer_id) GROUP BY customer_id ORDER BY customer_id
        """).fetchall()
        assert [r[0] for r in rows] == [f"C-{i:03}" for i in range(1, 21)]
        assert all(1 <= r[1] <= 3 for r in rows)


@pytest.mark.anyio
async def test_ownership():
    assert all("customer_id" not in t.params_json_schema["properties"] for t in TOOLS)
    ctx = RequestContext("C-001")
    orders = await invoke(lookup_orders, ctx)
    assert "ORD-1001" in orders and "ORD-1003" not in orders
    assert ctx.evidence[0].owner == "C-001"
    assert {"ORD-1001", "$24.37", "shopper01@example.com"} <= ctx.evidence[0].facts
    assert await invoke(get_shipping_status, ctx, order_id="ORD-1003") == DENIED
    assert await invoke(start_return, ctx, order_id="ORD-1003", reason="fit") == DENIED
    assert "Comet Parcel" in await invoke(get_shipping_status, ctx, order_id="ORD-1001")
    assert "started" in await invoke(start_return, ctx, order_id="ORD-1001", reason="fit")
    with data.connect() as db:
        assert tuple(db.execute("SELECT status, return_reason FROM orders WHERE order_id='ORD-1001'").fetchone()) == ("return_started", "fit")
        assert tuple(db.execute("SELECT status, return_reason FROM orders WHERE order_id='ORD-1003'").fetchone()) == ("delivered", None)
