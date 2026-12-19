import asyncio
import json

import httpx
import pytest

from omega.limiter import BudgetExceeded, Limiter, seconds

pytestmark = pytest.mark.anyio


class Clock:
    now = 0

    async def sleep(self, delay):
        self.now += delay

    def limiter(self, model="fake", **options):
        return Limiter(model, clock=lambda: self.now, sleep=self.sleep, **options)


async def test_concurrent_budget_and_restart():
    clock = Clock()
    a, b = clock.limiter(daily=2), clock.limiter(daily=2)
    results = await asyncio.gather(a.reserve(100), b.reserve(100), a.reserve(100),
                                   return_exceptions=True)
    assert sum(isinstance(r, BudgetExceeded) for r in results) == 1
    with pytest.raises(BudgetExceeded):
        await clock.limiter(daily=2).reserve(1)
    await clock.limiter("other").reserve(1)
    clock.now += 86400
    await a.reserve(100)


async def test_full_cap_is_per_model_and_rolling():
    clock = Clock()
    limiter = clock.limiter()
    for _ in range(80):
        await limiter.reserve(1)
    clock.now = 86399
    with pytest.raises(BudgetExceeded):
        await clock.limiter().reserve(1)
    await clock.limiter("other").reserve(1)
    clock.now = 86400
    await limiter.reserve(1)


async def test_external_usage_keeps_spare_requests():
    clock = Clock()
    limiter = clock.limiter()
    request = httpx.Request("POST", "https://example.com")
    await limiter.response(httpx.Response(200, request=request, json={}, headers={
        "x-ratelimit-remaining-requests": "21", "x-ratelimit-reset-requests": "14m24s",
    }))
    await limiter.reserve(100)
    with pytest.raises(BudgetExceeded):
        await clock.limiter().reserve(100)
    clock.now = 864
    await limiter.reserve(100)


async def test_pacing_missing_usage_and_reconciliation():
    clock = Clock()
    limiter = clock.limiter()
    await limiter.reserve(5000)
    await limiter.reserve(3100)
    assert clock.now == 60
    request = httpx.Request("POST", "https://example.com", content=b"x" * 2000)
    await limiter.request(request)
    await limiter.response(httpx.Response(200, request=request, json={"usage": {"total_tokens": 50}}))
    await limiter.reserve(4700)
    assert clock.now == 60
    with pytest.raises(BudgetExceeded):
        await limiter.reserve(8001)


async def test_headers_and_429():
    assert seconds("1m2.5s", 0) == 62.5
    assert seconds("Thu, 01 Jan 1970 00:00:12 GMT", 0) == 12
    assert seconds("900ms", 0) == .9
    clock = Clock()
    limiter = clock.limiter()
    request = httpx.Request("POST", "https://example.com")
    await limiter.response(httpx.Response(200, request=request, json={}, headers={
        "x-ratelimit-remaining-tokens": "70", "x-ratelimit-reset-tokens": "5s",
    }))
    await limiter.reserve(100)
    assert clock.now == 5
    await limiter.response(httpx.Response(429, request=request, headers={
        "retry-after": "3.5", "authorization": "secret-marker",
    }))
    await clock.limiter().reserve(200)
    assert clock.now == 8.5
    assert "secret-marker" not in json.dumps(json.loads(limiter.path.read_text()))
    await limiter.response(httpx.Response(429, request=request))
    with pytest.raises(BudgetExceeded):
        await limiter.reserve(100)
