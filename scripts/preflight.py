"""Go/no-go spike: Groq tool calling via OpenAI Agents SDK, traced to Sentry; read rate-limit headers."""
import asyncio, os, sys, time
from dotenv import load_dotenv

load_dotenv(sys.argv[1] if len(sys.argv) > 1 else ".env")
import httpx
import sentry_sdk
from sentry_sdk.integrations.openai_agents import OpenAIAgentsIntegration
from agents import Agent, Runner, function_tool, OpenAIChatCompletionsModel, set_tracing_disabled
from openai import AsyncOpenAI

MODEL = os.environ.get("GROQ_MODEL", "openai/gpt-oss-20b")
sentry_sdk.init(
    dsn=os.environ["SENTRY_DSN_BACKEND"],
    traces_sample_rate=1.0,
    environment="spike",
    release="omega-desk@spike",
    integrations=[OpenAIAgentsIntegration()],
    data_collection={"gen_ai": {"inputs": True, "outputs": True}},
)
set_tracing_disabled(True)  # OpenAI's own tracing exporter off; Sentry integration still patches

headers_seen = {}


async def hook(resp: httpx.Response):
    for k, v in resp.headers.items():
        if k.startswith("x-ratelimit") or k == "retry-after":
            headers_seen[k] = v


client = AsyncOpenAI(
    base_url="https://api.groq.com/openai/v1",
    api_key=os.environ["GROQ_API_KEY"],
    http_client=httpx.AsyncClient(event_hooks={"response": [hook]}),
)


@function_tool
def lookup_orders(customer_id: str) -> str:
    """Return the orders for a customer."""
    return '[{"order_id":"ORD-1042","status":"shipped","total":"$84.10"}]'


agent = Agent(
    name="Omega Desk",
    instructions="You are a support agent. Use tools. The customer id is C-007.",
    tools=[lookup_orders],
    model=OpenAIChatCompletionsModel(model=MODEL, openai_client=client),
)


async def main():
    sentry_sdk.set_user({"id": "C-007"})
    sentry_sdk.ai.set_conversation_id("spike-conv-1")
    t = time.time()
    r = await Runner.run(agent, "Where is my order?")
    print("ANSWER:", r.final_output)
    print("secs", round(time.time() - t, 2))
    print("usage", r.context_wrapper.usage)
    print("headers", headers_seen)


asyncio.run(main())
sentry_sdk.flush(10)
print("flushed")
