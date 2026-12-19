import json

import pytest
import sentry_sdk
from agents import set_tracing_disabled
from agents.tool_context import ToolContext
from sentry_sdk.transport import Transport

from omega import data, telemetry


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture(autouse=True)
def offline(tmp_path, monkeypatch):
    set_tracing_disabled(True)
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("GROQ_MODEL", "openai/gpt-oss-120b")
    monkeypatch.setenv("GROQ_API_KEY", "mock-credential")
    monkeypatch.setenv("SENTRY_DSN_BACKEND", "")
    monkeypatch.setenv("SENTRY_ENVIRONMENT", "offline")
    monkeypatch.setenv("OMEGA_VARIANT", "v1-baseline")
    data.seed()


@pytest.fixture
def spans(monkeypatch):
    class Sink(Transport):
        def capture_envelope(self, envelope):
            pass

    captured = []
    init = sentry_sdk.init

    def local_init(**kwargs):
        init(**kwargs, transport=Sink(),
             before_send_span=lambda s, _: captured.append(s) or s)

    monkeypatch.setattr(sentry_sdk, "init", local_init)
    telemetry.init("v1-baseline")
    yield captured
    sentry_sdk.get_client().close()


class Embedder:
    def __init__(self):
        self.inputs = []

    def embed(self, questions):
        for question in questions:
            self.inputs.append(question)
            yield [1, 0] if "hour" in question else [0, 1]


async def invoke(tool, context, **kwargs):
    arguments = json.dumps(kwargs)
    wrapper = ToolContext(context=context, tool_name=tool.name,
                          tool_call_id="fixture", tool_arguments=arguments)
    return await tool.on_invoke_tool(wrapper, arguments)
