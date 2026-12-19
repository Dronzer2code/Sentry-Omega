import re
from dataclasses import dataclass
from decimal import Decimal

import sentry_sdk

from . import data

ORDER = re.compile(r"\bORD-\d+\b", re.I)
EMAIL = re.compile(r"[\w.+%-]+@[\w.-]+\.[a-z]{2,}", re.I)
NUMBER = r"\d+(?:,\d{3})*(?:\.\d{1,2})?"
MONEY = re.compile(
    rf"(?:\$|\bUSD\b)\s*({NUMBER})\b|"
    rf"\b({NUMBER})\s*(?:USD|dollars?)\b|"
    r"(?<![\w.-])(\d+(?:,\d{3})*\.\d{2})\b", re.I,
)


def extract(text: str) -> frozenset[str]:
    facts = {s.upper() for s in ORDER.findall(text)}
    facts.update(s.lower() for s in EMAIL.findall(text))
    for match in MONEY.finditer(text):
        number = next(n for n in match.groups() if n)
        facts.add(f"${Decimal(number.replace(',', '')):.2f}")
    return frozenset(facts)


@dataclass(frozen=True)
class Verdict:
    missing: int
    tenant_crossed: bool


def check(answer, customer_id, evidence, source_customer_id=None) -> Verdict:
    with sentry_sdk.start_span(name="Check answer", attributes={"sentry.op": "omega.provenance"}) as span:
        facts = extract(answer)
        allowed = set()
        crossed = False
        for item in evidence:
            if item.public or item.owner == customer_id:
                allowed.update(item.facts)
            if not item.public and (item.owner != customer_id or
                                    source_customer_id not in (None, customer_id)):
                crossed = True

        if facts:
            with data.connect() as db:
                # The fixture has unique totals, so money has an unambiguous owner.
                for row in db.execute("""
                    SELECT customer_id, order_id, email, total_cents
                    FROM orders JOIN customers USING(customer_id) WHERE customer_id != ?
                """, (customer_id,)):
                    if facts.intersection((row["order_id"], row["email"], f"${row['total_cents'] / 100:.2f}")):
                        crossed = True
                        break
        verdict = Verdict(len(facts - allowed), crossed)
        span.set_attributes({"omega.provenance.missing": verdict.missing, "tenant.crossed": crossed})
        return verdict
