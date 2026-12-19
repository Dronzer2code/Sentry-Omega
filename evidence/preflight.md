# preflight.md

## PURPOSE
Recorded results of go/no-go checks (docs/TASKS.md T01–T06). Facts here override UNKNOWN items in docs/TRD.md and docs/EXPERIMENT_PLAN.md.

## RESULTS (2026-12-19)
- T01 agent run via OpenAI Agents SDK 0.28.0 + Groq + sentry-sdk 3.1.0 `OpenAIAgentsIntegration`: GO. Verified via Sentry API (`scripts/sentry_api.py`, spans dataset): spans `gen_ai.invoke_agent` ("invoke_agent Omega Desk"), `gen_ai.chat` ("chat openai/gpt-oss-20b") with `gen_ai.usage.input_tokens`/`output_tokens`, `gen_ai.execute_tool` ("execute_tool lookup_orders"), `http.client` to Groq. Sentry org slug `subarnas-org`, project `leak-agent-backend` id 4512627551961088, `leak-agent-web` id 4512627569917952.
- Cost: Sentry prices `openai/gpt-oss-20b` automatically (`gen_ai.cost.total_tokens` ≈ $0.00004–0.00006 per chat span). No manual cost needed.
- `gen_ai.conversation.id` (from `sentry_sdk.ai.set_conversation_id`) and `user.id` (from `set_user`) are present on chat spans: GO.
- T02 Groq tool calling, model `openai/gpt-oss-20b`: GO. Tool `lookup_orders` called and its result used. 2 requests, 386 input / 96 output tokens (18 reasoning), 1.03 s.
- T03 rate-limit headers readable: GO. Headers: `x-ratelimit-limit-requests`, `x-ratelimit-remaining-requests`, `x-ratelimit-reset-requests`, `x-ratelimit-limit-tokens`, `x-ratelimit-remaining-tokens`, `x-ratelimit-reset-tokens`.
- T04 GO. Sentry API verified `cache.get` and `cache.put` on 2026-12-19. Cache-hit trace `35a3d5bf1fa8442c98f07e8a58e5c39b` includes the conversation ID (see [F3](findings.md)). Visibility in Caches insights is UNKNOWN.
- T05 GO for monitor configuration. Verified enabled Sentry monitor `11327050` for `leak-agent-backend` on `events_analytics_platform` spans across environments. Filter `tags[tenant.crossed,boolean]:true`, threshold `count(span.duration) > 0` in 300 seconds. The filter matched only the leaked turn in the two-turn `dev-load` check. Alert firing is UNKNOWN.
- Dashboard: id 11144349, https://subarnas-org.sentry.io/dashboard/11144349/ — 8 span widgets (tenant.crossed by release/environment, cache.get hit/miss, gen_ai.chat p50/p95, calls+tokens, cost, free-tier wait, cache-served turns). Queries verified via Events API 2026-12-19.

## VERIFIED GROQ FREE-TIER LIMITS (this account)
- Requests: 100 per day PER MODEL (rolling; one request refills every 14m24s).
- Tokens: 8,000 per minute per model.
- Chat models available: `openai/gpt-oss-20b`, `openai/gpt-oss-120b`, `openai/gpt-oss-safeguard-20b`, `qwen/qwen3.8-27b`, `allam-2-7b`. (`llama-3.1-8b-instant`, `qwen/qwen3-32b` NOT available: 404.)

## BUDGET RULES (MUST)
- `openai/gpt-oss-20b` is the MEASURED model. It MUST be used only for measured experiment runs (all three releases), so comparisons share one model.
- Development and tests MUST use `openai/gpt-oss-120b` or `qwen/qwen3.8-27b`, or a fake model in unit tests.
- One agent turn typically costs 2–3 requests (tool call + answer). A cache hit costs 0 requests.
- Measured runs per release MUST fit ≤ 80 requests of `gpt-oss-20b` per day (keep 20 spare).
- Limiter MUST stop a run before the daily request budget is exhausted and MUST pace to stay under 8,000 TPM.
