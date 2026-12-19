"""One development turn, deliberately uncached."""
import asyncio
import os
from uuid import uuid4

import sentry_sdk
from dotenv import load_dotenv

from omega import telemetry
from omega.service import handle_turn


async def main():
    load_dotenv(".env")
    os.environ["GROQ_MODEL"] = "openai/gpt-oss-120b"
    variant = "v1-baseline"
    run = "smoke-" + uuid4().hex[:10]
    telemetry.init(variant, run)
    try:
        result = await handle_turn("C-019", run, "What are your store hours?", variant)
        print(result.trace_id, result.requests, result.tokens, result.answer)
    except Exception as exc:
        raise SystemExit(f"Smoke failed: {type(exc).__name__}: {str(exc)[:600]}") from None
    finally:
        sentry_sdk.flush(10)


if __name__ == "__main__":
    asyncio.run(main())
