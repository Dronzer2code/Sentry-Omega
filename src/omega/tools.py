import json
from dataclasses import dataclass, field

from agents import RunContextWrapper, function_tool

from . import data
from .provenance import extract

PUBLIC = {
    "get_store_hours": "Omega Outfitters is open daily from 9 AM to 6 PM Eastern.",
    "get_return_policy": "Return unused items within 30 days of delivery with proof of purchase.",
}
DENIED = "Order unavailable for this customer."


@dataclass(frozen=True)
class Evidence:
    tool: str
    result: str
    owner: str | None
    facts: frozenset[str]

    @property
    def public(self):
        return self.owner is None and PUBLIC.get(self.tool) == self.result


@dataclass
class RequestContext:
    customer_id: str
    evidence: list[Evidence] = field(default_factory=list)

    def record(self, tool, result):
        owner = None if tool in PUBLIC else self.customer_id
        self.evidence.append(Evidence(tool, result, owner, extract(result)))
        return result


@function_tool
def lookup_orders(ctx: RunContextWrapper[RequestContext]) -> str:
    """List the caller's orders, statuses, totals and contact email."""
    caller = ctx.context
    with data.connect() as db:
        rows = db.execute("""
            SELECT order_id, status, total_cents, email
            FROM orders JOIN customers USING(customer_id)
            WHERE customer_id=? ORDER BY order_id
        """, (caller.customer_id,))
        orders = [dict(order_id=row["order_id"], status=row["status"],
                       total=f"${row['total_cents'] / 100:.2f}", email=row["email"])
                  for row in rows]
    return caller.record("lookup_orders", json.dumps(orders))


@function_tool
def get_shipping_status(ctx: RunContextWrapper[RequestContext], order_id: str) -> str:
    """Get status, carrier and tracking for one of the caller's orders."""
    caller = ctx.context
    with data.connect() as db:
        row = db.execute("""
            SELECT order_id, status, carrier, tracking FROM orders
            WHERE order_id=? AND customer_id=?
        """, (order_id, caller.customer_id)).fetchone()
    return caller.record("get_shipping_status", json.dumps(dict(row)) if row else DENIED)


@function_tool
def start_return(ctx: RunContextWrapper[RequestContext], order_id: str, reason: str) -> str:
    """Start a return only on an explicit request from the order owner."""
    caller = ctx.context
    with data.connect() as db:
        row = db.execute("""
            UPDATE orders SET status='return_started', return_reason=?
            WHERE order_id=? AND customer_id=? RETURNING order_id
        """, (reason, order_id, caller.customer_id)).fetchone()
    return caller.record("start_return", f"Return started for {order_id}." if row else DENIED)


@function_tool
def get_return_policy(ctx: RunContextWrapper[RequestContext]) -> str:
    """Get the public return policy."""
    return ctx.context.record("get_return_policy", PUBLIC["get_return_policy"])


@function_tool
def get_store_hours(ctx: RunContextWrapper[RequestContext]) -> str:
    """Get public store hours."""
    return ctx.context.record("get_store_hours", PUBLIC["get_store_hours"])


TOOLS = [lookup_orders, get_shipping_status, start_return, get_return_policy, get_store_hours]


def _groq_compatible(tool):
    # Groq rejects `"required": []` when `properties` is empty ("'required' present but 'properties' is missing").
    schema = tool.params_json_schema
    if not schema.get("properties"):
        schema.pop("required", None)
    return tool


for _tool in (lookup_orders, get_return_policy, get_store_hours):
    _groq_compatible(_tool)
