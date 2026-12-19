import pytest
from conftest import invoke

from omega.provenance import Verdict, check, extract
from omega.tools import RequestContext, lookup_orders


def test_normalization():
    assert extract("ORD-1001 ord-1001 $1,200 USD 1200.00 1200 dollars A@EXAMPLE.COM.") == {
        "ORD-1001", "$1200.00", "a@example.com",
    }
    assert check("$999.95, $999.95", "C-001", []) == Verdict(1, False)
    assert check("ORD-1001", "C-001", []) == Verdict(1, False)


@pytest.mark.anyio
async def test_owner_lookup_independent_of_source():
    ctx = RequestContext("C-001")
    await invoke(lookup_orders, ctx)
    for fact in ["ORD-1001", "shopper01@example.com", "$24.37"]:
        assert check(fact, "C-001", ctx.evidence) == Verdict(0, False)
        assert check(fact, "C-002", []) == Verdict(1, True)
        assert check(fact, "C-002", ctx.evidence) == Verdict(1, True)
    assert check("Shipped", "C-002", ctx.evidence) == Verdict(0, True)
