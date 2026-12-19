import os
from contextlib import contextmanager, nullcontext

import agents
import sentry_sdk
import sentry_sdk.ai
from sentry_sdk.integrations.openai_agents import OpenAIAgentsIntegration

from . import VARIANTS


def init(variant, environment=None):
    if variant not in VARIANTS:
        raise ValueError("Unknown release variant")
    agents.set_tracing_disabled(True)
    return sentry_sdk.init(
        dsn=os.environ["SENTRY_DSN_BACKEND"],
        environment=environment or os.environ["SENTRY_ENVIRONMENT"],
        release=f"omega-desk@{variant}",
        traces_sample_rate=1.0,
        trace_propagation_targets=[],
        integrations=[OpenAIAgentsIntegration()],
        data_collection={
            "gen_ai": {"inputs": True, "outputs": True},
            "http_headers": {"request": {"mode": "allowlist", "terms": []}},
            "http_bodies": [], "stack_frame_variables": False,
        },
    )


@contextmanager
def turn_span(customer_id, conversation_id, variant):
    with sentry_sdk.isolation_scope():
        sentry_sdk.set_user({"id": customer_id})
        sentry_sdk.ai.set_conversation_id(conversation_id)
        scope = sentry_sdk.get_current_scope()
        # FastAPI already owns the server span. Direct driver calls need a root.
        server = scope._server_segment_span
        if server is None:
            scope.set_new_propagation_context()
        manager = nullcontext(server) if server is not None else sentry_sdk.start_span(
            name="Omega Desk turn", attributes={"sentry.op": "omega.turn"}, parent_span=None,
        )
        with manager as span:
            span.set_attributes({
                "omega.customer_id": customer_id,
                "omega.release_variant": variant,
                "gen_ai.conversation.id": conversation_id,
                "user.id": customer_id,
            })
            yield span


@contextmanager
def cached_agent_span(question, answer, conversation_id, source_customer_id, model):
    """Record a cache-served turn as an agent turn so AI Agents / Conversations views can see it.

    Without this span a cache hit has no gen_ai.* span at all and the leaked reply is invisible
    in Sentry's AI views (found on 2026-12-19, see evidence/findings.md).
    """
    import json

    with sentry_sdk.start_span(
        name="invoke_agent Omega Desk",
        attributes={
            "sentry.op": "gen_ai.invoke_agent",
            "gen_ai.operation.name": "invoke_agent",
            "gen_ai.agent.name": "Omega Desk",
            "gen_ai.request.model": model,
            "gen_ai.conversation.id": conversation_id,
            "gen_ai.input.messages": json.dumps([{"role": "user", "content": question}]),
            "gen_ai.output.messages": json.dumps([{"role": "assistant", "content": answer}]),
            "gen_ai.usage.input_tokens": 0,
            "gen_ai.usage.output_tokens": 0,
            "gen_ai.usage.total_tokens": 0,
            "omega.served_from": "cache",
            "omega.cache.source_customer_id": source_customer_id,
        },
    ) as span:
        yield span
