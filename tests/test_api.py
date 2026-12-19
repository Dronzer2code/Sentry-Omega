import asyncio
import json

import httpx
import pytest
import sentry_sdk

from omega import service

pytestmark = pytest.mark.anyio


async def test_parallel_users(spans, monkeypatch):
    from omega.api import app

    async def fake(ctx, messages):
        await asyncio.sleep(0)
        assert sentry_sdk.get_isolation_scope()._user["id"] == ctx.customer_id
        assert sentry_sdk.get_current_scope().get_conversation_id() == messages[-1]["content"]
        return "hello", 40, 1

    desk = service.Desk("v1-baseline", agent=fake)
    monkeypatch.setattr(service, "_desk", lambda variant: desk)
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        assert (await client.get("/healthz")).json() == {"status": "ok"}
        results = await asyncio.gather(*(client.post("/chat", json={
            "customer_id": f"C-00{i}", "conversation_id": str(i), "message": str(i),
        }) for i in (1, 2)))
        assert len({r.json()["trace_id"] for r in results}) == 2
        for i, result in enumerate(results, 1):
            assert result.status_code == 200 and result.json()["tokens"] == 40
            turn = [s["attributes"] for s in spans if s["trace_id"] == result.json()["trace_id"]]
            roots = [a for a in turn if a["sentry.op"] == "http.server"]
            assert len(roots) == 1
            assert roots[0]["omega.customer_id"] == f"C-00{i}"
            assert roots[0]["gen_ai.conversation.id"] == str(i)
            assert not any(a["sentry.op"].startswith("cache.") for a in turn)


async def test_sdk_loop_and_429(spans, monkeypatch):
    from omega.api import app

    attempts = []

    def respond(request):
        body = json.loads(request.content)
        attempts.append(body)
        assert body["model"] == "openai/gpt-oss-120b"
        if len(attempts) == 3:
            return httpx.Response(429, headers={"retry-after": "8", "x-test": "private-marker"},
                                  json={"error": {"message": "quota"}})
        first = len(attempts) == 1
        message = {"role": "assistant", "content": None if first else "Open daily"}
        if first:
            message["tool_calls"] = [{"id": "call", "type": "function",
                                      "function": {"name": "get_store_hours", "arguments": "{}"}}]
        else:
            assert "9 AM" in body["messages"][-1]["content"]
        return httpx.Response(200, json={
            "id": "mock", "object": "chat.completion", "created": 1, "model": body["model"],
            "choices": [{"index": 0, "message": message, "finish_reason": "tool_calls" if first else "stop"}],
            "usage": {"prompt_tokens": 50, "completion_tokens": 5, "total_tokens": 55},
        })

    transport = httpx.MockTransport(respond)
    monkeypatch.setattr(httpx.AsyncHTTPTransport, "handle_async_request", transport.handle_async_request)
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        payload = {"customer_id": "C-019", "conversation_id": "mock", "message": "hours"}
        answer = await client.post("/chat", json=payload)
        assert answer.status_code == 200 and answer.json()["tokens"] == 110
        assert answer.json()["requests"] == 2
        limited = await client.post("/chat", json=payload)
        assert limited.status_code == 429 and len(attempts) == 3
    attrs = [s["attributes"] for s in spans]
    assert any(a.get("omega.groq.retry_after_seconds") == 8 for a in attrs)
    assert "mock-credential" not in str(spans) and "private-marker" not in str(spans)
    ops = [s["attributes"]["sentry.op"] for s in spans if s["trace_id"] == answer.json()["trace_id"]]
    assert ops.count("gen_ai.invoke_agent") == 1
    assert ops.count("gen_ai.chat") == 2
    assert ops.count("gen_ai.execute_tool") == 1


async def test_browser_demo(spans, monkeypatch):
    from omega.api import app

    monkeypatch.setenv("SENTRY_DSN_WEB", "https://public@example.com/1")
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        config = (await client.get("/config")).json()
        assert config == {
            "dsn": "https://public@example.com/1",
            "release": "omega-desk@v1-baseline",
            "environment": "offline",
        }
        customers = (await client.get("/customers")).json()
        assert [c["id"] for c in customers] == [f"C-{i:03}" for i in range(1, 21)]
        assert all(set(c) == {"id", "name"} and c["name"] for c in customers)
        page = await client.get("/")
        assert page.status_code == 200
        assert page.headers["content-type"].startswith("text/html")
        assert "Omega Outfitters" in page.text


async def test_browser_trace_continues_on_server_span(spans, monkeypatch):
    from omega.api import app

    async def fake(ctx, messages):
        return "Open daily", 40, 1

    desk = service.Desk("v1-baseline", agent=fake)
    monkeypatch.setattr(service, "_desk", lambda variant: desk)
    trace_id = "a" * 32
    parent = "b" * 16
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post("/chat", headers={
            "sentry-trace": f"{trace_id}-{parent}-1",
            "baggage": f"sentry-trace_id={trace_id},sentry-sampled=true",
        }, json={"customer_id": "C-001", "conversation_id": "browser", "message": "Hours?"})
    assert response.json()["trace_id"] == trace_id
    turn, = [s for s in spans if s["attributes"].get("omega.customer_id") == "C-001"]
    assert turn["attributes"]["sentry.op"] == "http.server"
    assert turn["parent_span_id"] == parent
