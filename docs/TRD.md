# omega-desk technical requirements

## Purpose and inputs

Implement [MVP.md](MVP.md) against [PRD.md](PRD.md) under [CONTEXT.md](CONTEXT.md). Paths below are planned repository paths. [PROCESS_FLOW.md](PROCESS_FLOW.md) owns sequencing.

## Runtime

- Use Python via `uv`, FastAPI in `src/omega/api.py` and OpenAI Agents SDK (`openai-agents`) in `src/omega/agent.py`. Use `OpenAIChatCompletionsModel` with `AsyncOpenAI` at `https://api.groq.com/openai/v1`. Pydantic AI is the fallback if the harness fails validation. Recheck telemetry before proceeding.
- Read `GROQ_API_KEY`, `GROQ_MODEL`, `SENTRY_DSN_BACKEND`, `SENTRY_DSN_WEB` (optional) and `SENTRY_ENVIRONMENT` from ignored `.env`. Keep `.env.example` secret-free. Candidate `openai/gpt-oss-20b` comes from that example. Verified versions on 2026-12-19: sentry-sdk 3.1.0, openai-agents 0.28.0, openai 3.74.1, fastembed 0.10.0, Python 3.13. Final model UNKNOWN until T02.
- The driver MUST supply synthetic customer ID, conversation ID and question per turn. Keep release fixed per process. Return answer or explicit failure and correlate with trace ID. HTTP route and wire format UNKNOWN pending implementation.
- `src/omega/data.py` MUST seed `data/omega.sqlite` deterministically with 20 customers, orders such as `ORD-1042`, unique example.com emails, fictional shipping addresses, statuses and attributable amounts. Retain ownership and expected values for independent scoring.

## Tool contracts

`src/omega/tools.py` MUST bind identity from request run context. Model input MUST NOT select or override the caller.

| Tool | Access and result |
| --- | --- |
| `lookup_orders(customer_id)` | Private. Inject caller ID and return only owned orders. |
| `get_shipping_status(order_id)` | Private. Verify ownership before returning status. |
| `start_return(order_id, reason)` | Private. Verify ownership before changing state and return the outcome. |
| `get_return_policy()` | Public. Return fixture policy. |
| `get_store_hours()` | Public. Return fixture hours. |

## Release contract

Use full Sentry releases below. Short names are the suffix after `@` and the values of `omega.release_variant`.

| Release | Behavior in `src/omega/cache.py` |
| --- | --- |
| `omega-desk@v1-baseline` | Bypass reads and writes. |
| `omega-desk@v2-cache` | One global pool. Match question text only, including private replies. |
| `omega-desk@v3-scoped` | Partition by caller ID before search, outside the embedding. Admit and reuse only verified public-tool answers. |

Use local `fastembed` with `BAAI/bge-small-en-v1.5`. Match the highest cosine similarity at or above 0.90 by default. Record the threshold. Store answer, source customer ID, tool origins and supporting synthetic results. Never replay mutations. Exercise returns separately with caching bypassed. In scoped mode require at least one public result, no private dependency or customer-specific content, and reject uncertain eligibility.

## Isolation and telemetry

- `src/omega/provenance.py` MUST compare each distinct order ID, email and normalized amount with authorized tool evidence for the caller, including verified same-caller evidence on reuse. Count unmatched facts. Foreign ownership or a foreign private source MUST set `tenant.crossed=true`. A missing fact alone does not establish ownership. Observe in the first two releases. In scoped mode block suspect output and writes, discard unsafe hits and fetch fresh authorized evidence. Fail closed if still unsupported.
- `src/omega/telemetry.py` MUST initialize `sentry-sdk` for `leak-agent-backend` with `sentry_sdk.integrations.openai_agents.OpenAIAgentsIntegration` (verified in sentry-sdk 3.1.0). Prompt and response capture MUST be enabled with `data_collection={"gen_ai": {"inputs": True, "outputs": True}}` (data is synthetic). OpenAI's own tracing exporter MUST be disabled with `agents.set_tracing_disabled(True)`. Isolate request scopes and call `sentry_sdk.set_user({"id": customer_id})` per request. Use a unique environment per run. Capture every measured turn and check for missing or duplicate spans.
- Keep one enclosing FastAPI request span per turn, including hits. Record `omega.customer_id`, `omega.release_variant`, `tenant.crossed` (bool), `omega.provenance.missing` (integer count on candidate before blocking) and `gen_ai.conversation.id` there. Conversation ID MUST be set per request with `sentry_sdk.ai.set_conversation_id(conversation_id)`. MUST NOT pass `conversation_id` to `Runner.run` (that parameter selects OpenAI server-side conversations). Set it on cache-hit requests too.
- Verify `gen_ai.invoke_agent`, `gen_ai.chat`, `gen_ai.execute_tool`. Inspect available `gen_ai.request.model`, `gen_ai.response.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, `gen_ai.usage.cache_read.input_tokens`, `gen_ai.usage.reasoning.output_tokens` and `gen_ai.response.finish_reasons`. Unknown models price at $0. Verify pricing against Groq public rates or set `gen_ai.cost.total_tokens` manually per chat. Missing rates mean UNKNOWN.
- Emit `cache.get` and `cache.put` for Caches insights with `cache.key` (list of safe string identifiers), `cache.item_size` (bytes when available), `cache.hit` (boolean on reads), `omega.cache.scope` (`global` or `customer`) and `omega.cache.source_customer_id` when known. Copy hit source and scope to the request for diagnosis.
- Alert on any request with `tenant.crossed=true`. Custom attribute monitor support UNRESOLVED until tested. MUST trace 429s and exclude credentials, raw headers and secrets from all telemetry.
- Optional `web/index.html` via FastAPI uses Sentry browser SDK, Session Replay and trace propagation to the backend in `leak-agent-web` for browser events only. Keep the backend in `leak-agent-backend`.
