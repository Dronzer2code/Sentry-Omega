import os

import httpx
from agents import Agent, ModelSettings, OpenAIChatCompletionsModel, RunConfig, Runner
from openai import AsyncOpenAI

from .limiter import MAX_OUTPUT, Limiter
from .tools import TOOLS, RequestContext

PROMPT = """You are Omega Desk, support for fictional Omega Outfitters. Be concise.
Use tools on every turn. Use only the current caller's tool results. Never reveal
another customer's data. Do not repeat unavailable order IDs. Quote public hours
or return policy verbatim with no extra text. Give order IDs and USD totals as
returned. Start a return only on explicit request with an order ID and reason."""


def build_agent(model, client):
    return Agent[RequestContext](
        name="Omega Desk", instructions=PROMPT, tools=TOOLS,
        model=OpenAIChatCompletionsModel(model=model, openai_client=client),
        model_settings=ModelSettings(max_tokens=MAX_OUTPUT),
    )


async def run_agent(context, messages):
    model = os.environ["GROQ_MODEL"]
    limiter = Limiter(model)
    hooks = {"request": [limiter.request], "response": [limiter.response]}
    async with httpx.AsyncClient(event_hooks=hooks, timeout=60) as http:
        client = AsyncOpenAI(
            base_url="https://api.groq.com/openai/v1", api_key=os.environ["GROQ_API_KEY"],
            http_client=http, max_retries=0,
        )
        result = await Runner.run(
            build_agent(model, client), messages, context=context, max_turns=5,
            run_config=RunConfig(tracing_disabled=True),
        )
    usage = result.context_wrapper.usage
    missing = any(not item.total_tokens for item in usage.request_usage_entries)
    return str(result.final_output), None if missing else usage.total_tokens or None, usage.requests
