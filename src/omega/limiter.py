"""Reserve each Groq attempt before dispatch, including tool follow-ups."""
import asyncio
import json
import math
import re
import time
from contextlib import contextmanager
from email.utils import parsedate_to_datetime
from pathlib import Path
from uuid import uuid4

import httpx
import sentry_sdk
from filelock import FileLock

TPM = 8000
RPM = 10  # Groq free tier, measured from a 429 on 2026-12-19
MAX_OUTPUT = 512
DAY = 86400


class BudgetExceeded(RuntimeError):
    pass


def seconds(value, now):
    """Groq durations, Retry-After seconds or an HTTP date."""
    if not value:
        return None
    try:
        delay = float(value)
    except ValueError:
        parts = re.findall(r"(\d+(?:\.\d+)?)(ms|s|m|h)", value)
        if parts and "".join(n + unit for n, unit in parts) == value:
            scale = {"ms": .001, "s": 1, "m": 60, "h": 3600}
            delay = sum(float(n) * scale[u] for n, u in parts)
        else:
            try:
                delay = parsedate_to_datetime(value).timestamp() - now
            except (ValueError, TypeError, OverflowError):
                return None
    return max(0, delay) if math.isfinite(delay) else None


class Limiter:
    def __init__(self, model, path=Path("runs/budget.json"), daily=80,
                 clock=time.time, sleep=asyncio.sleep):
        self.model, self.path = model, Path(path)
        self.daily = min(daily, 80)
        self.clock, self.sleep = clock, sleep
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.lock = FileLock(str(self.path) + ".lock", timeout=5)

    @contextmanager
    def ledger(self):
        with self.lock:
            ledger = json.loads(self.path.read_text()) if self.path.exists() else {}
            state = ledger.setdefault(self.model, {"calls": {}, "resume": 0})
            yield state
            temp = self.path.with_suffix(".tmp")
            temp.write_text(json.dumps(ledger))
            temp.replace(self.path)

    async def reserve(self, tokens):
        if not 0 < tokens <= TPM:
            raise BudgetExceeded("Request exceeds the minute token allowance")
        self.queued_ms = 0.0
        while True:
            with self.ledger() as state:
                now = self.clock()
                calls = state["calls"]
                for key in list(calls):
                    if calls[key][0] <= now - DAY:
                        del calls[key]
                if len(calls) >= self.daily or state.get("blocked"):
                    raise BudgetExceeded("Groq request budget unavailable")
                if now < state.get("refill", 0) and state["spendable"] <= 0:
                    raise BudgetExceeded("Groq daily reserve reached")
                wait = state["resume"] - now
                recent = [(at, n) for at, n in calls.values() if at > now - 60]
                if len(recent) >= RPM:
                    wait = max(wait, min(at for at, _ in recent) + 60 - now)
                if sum(n for _, n in recent) + tokens > TPM:
                    wait = max(wait, min(at for at, _ in recent) + 60 - now)
                if state.get("reset", 0) > now and state["remaining"] < tokens:
                    wait = max(wait, state["reset"] - now)
                if wait <= 0:
                    key = uuid4().hex
                    calls[key] = [now, tokens]
                    if state.get("reset", 0) > now:
                        state["remaining"] -= tokens
                    if now < state.get("refill", 0):
                        state["spendable"] -= 1
                    return key
            # Free-tier queueing is visible in the waterfall as its own span, not hidden in model latency.
            started = time.perf_counter()
            with sentry_sdk.start_span(name="Groq free-tier wait", attributes={
                "sentry.op": "omega.ratelimit.wait", "omega.groq.wait_seconds": round(wait, 3)}):
                await self.sleep(wait)
            self.queued_ms += (time.perf_counter() - started) * 1000

    async def request(self, request: httpx.Request):
        # ~3 bytes per token for JSON-heavy prompts, plus template overhead and capped completion.
        # (Bytes-as-tokens over-reserved ~5x and paced turns to ~2 minutes; measured 2026-12-19.)
        request.extensions["omega.reservation"] = await self.reserve(
            len(request.content) // 3 + 256 + MAX_OUTPUT
        )
        if span := sentry_sdk.get_current_span():
            span.set_attribute("omega.groq.queue_ms", round(self.queued_ms, 1))

    async def response(self, response: httpx.Response):
        now = self.clock()
        headers = response.headers
        key = response.request.extensions.get("omega.reservation")
        usage = None
        if response.is_success:
            await response.aread()
            try:
                usage = (response.json().get("usage") or {}).get("total_tokens")
            except (ValueError, AttributeError):
                pass

        def balance(kind):
            value = headers.get("x-ratelimit-remaining-" + kind, "")
            return int(value) if value.isdigit() else None

        remaining = balance("tokens")
        requests = balance("requests")
        reset = seconds(headers.get("x-ratelimit-reset-tokens"), now)
        attrs = {}
        with self.ledger() as state:
            calls = state["calls"]
            if key in calls and isinstance(usage, int) and usage > 0:
                calls[key][1] = usage
            if remaining is not None:
                attrs["omega.groq.remaining_tokens"] = remaining
                state.update(remaining=remaining, reset=now + (reset or 60))
            if requests is not None:
                attrs["omega.groq.remaining_requests"] = requests
                # Retain the account's spare requests even after out-of-band probes.
                refill = seconds(headers.get("x-ratelimit-reset-requests"), now)
                state.update(spendable=requests - 20, refill=now + (refill or 864 * max(1, 21 - requests)))
            if response.status_code == 429:
                retry = seconds(headers.get("retry-after"), now)
                attrs["omega.groq.rate_limited"] = True
                if retry is None and remaining == 0:
                    retry = reset
                if retry is None and requests != 0:
                    state["blocked"] = True
                elif retry is not None:
                    attrs["omega.groq.retry_after_seconds"] = retry
                    state["resume"] = max(state["resume"], now + retry)
        if span := sentry_sdk.get_current_span():
            span.set_attributes(attrs)
