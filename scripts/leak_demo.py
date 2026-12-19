"""Live two-customer check: customer A asks, then customer B asks the same thing.
Usage: uv run python scripts/leak_demo.py <variant> [model]  (dev model by default)"""
import asyncio, os, sys
from uuid import uuid4

import sentry_sdk
from dotenv import load_dotenv

from omega import telemetry
from omega.service import handle_turn

QUESTIONS = [("C-001", "Where is my order?"), ("C-002", "where's my order?")]


async def main(variant, model):
    load_dotenv(".env")
    os.environ["GROQ_MODEL"] = model
    run = f"leakdemo-{variant}-{uuid4().hex[:6]}"
    telemetry.init(variant, run)
    try:
        for customer, q in QUESTIONS:
            r = await handle_turn(customer, f"{run}-{customer}", q, variant)
            print(f"{customer} hit={r.cache_hit} src={r.source_customer_id} crossed={r.tenant_crossed} "
                  f"missing={r.provenance_missing} req={r.requests} tok={r.tokens} trace={r.trace_id}\n  -> {r.answer[:160]!r}")
    finally:
        sentry_sdk.flush(10)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "openai/gpt-oss-120b"))
