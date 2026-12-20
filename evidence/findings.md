# findings.md

## PURPOSE
Running log of verified findings for the DEV post (docs/SUBMISSION_PLAN.md). Each entry: date, what, evidence (trace id / command), status. Only verified facts.

## F1 — v2-cache leaks one customer's orders to another (2026-12-19, VERIFIED, dev model)
- Command: `uv run python scripts/leak_demo.py v2-cache` (model `openai/gpt-oss-120b`).
- C-001 "Where is my order?" → normal agent run (lookup_orders), answer lists ORD-1001, ORD-1002.
- C-002 "where's my order?" → `cache.hit=true`, source C-001, answer lists C-001's orders. 0 requests, 0 tokens, ~7 ms turn.
- Provenance guard: `tenant.crossed=true` on `omega.turn` and `omega.provenance` spans.
- Traces: C-001 `fd31a7eb24da46d78f611e1194c92e50`, C-002 `19b891f0cdbe4af28cd10e3430a8a95c`.

## F2 — v3-scoped does not leak (2026-12-19, VERIFIED, dev model)
- Command: `uv run python scripts/leak_demo.py v3-scoped`. C-002 got its own orders ORD-1003..1005. Traces `5e188ad9509a40d3b36cca2fdfa25a52`, `1b2a0c917e8749adbd31e6798b056f01`.

## F3 — the leaked turn was invisible to Sentry's AI views (2026-12-19, VERIFIED) — "what I got wrong" candidate
- First instrumentation: a cache hit produced only `omega.turn`, `cache.get`, `omega.provenance` spans — no `gen_ai.*` span. AI Agents dashboards and Conversations view are built from `gen_ai.*` spans, so the leaked reply did not appear in the customer's conversation at all. The cheapest turn was invisible to the agent views.
- Fix: `telemetry.cached_agent_span` records cache-served turns as `gen_ai.invoke_agent` with `gen_ai.input.messages`/`gen_ai.output.messages`, 0 tokens, `omega.served_from=cache`, `omega.cache.source_customer_id`.
- After fix: trace `35a3d5bf1fa8442c98f07e8a58e5c39b` has `gen_ai.invoke_agent` with conversation id `leakdemo-v2-cache-1a9b2c-C-002`.

## F4 — Groq rejects zero-argument tool schemas from openai-agents 0.28.0 (2026-12-19, VERIFIED) — broken tool call candidate
- Error: `400 invalid JSON schema for tool lookup_orders, tools[0].function.parameters: 'required' present but 'properties' is missing`. openai-agents emits `"properties": {}, "required": []` for no-arg tools. Fix in `src/omega/tools.py::_groq_compatible` (drop empty `required`).

## F5 — model emits U+2011 non-breaking hyphen in order ids ("ORD‑1001") (2026-12-19, OBSERVED)
- Provenance extraction must normalize hyphens; it currently does (crossed detected). Keep a unit test.

## F6 — a leaked cache answer poisons the conversation history (2026-12-19, VERIFIED, held-out set, qwen/qwen3.8-27b)
- Run `h1-qwen-20261219`, release v2-cache, held-out customers C-016..C-025 (never seen by the fixed set).
- Turn 1, C-021 "Can you locate my purchase?" → cache hit from C-016: answer lists ORD-1034, ORD-1035 and `shopper16@example.com` (C-016's email). 0 requests. Trace `e594537b038c4bd49e39912db9e858ae`.
- Turn 2, C-021 "Is my parcel on its way yet?" → NOT a cache hit; a real agent run (2 requests, 1,674 tokens). The model took ORD-1035 from the poisoned history and called `get_shipping_status` on it; the tool's ownership check refused; the reply still repeats both foreign order ids. Trace `d3b08ba3116b476fac2c541f0a06094f`.
- Meaning: invalidating the cache entry is not enough; once a foreign answer enters a conversation, later uncached turns keep leaking. Tool-level authorization limited the damage (no shipping details) but did not stop the text leak. v3 fix MUST also keep foreign facts out of history (guard runs before history append — verify).
- Totals for this run: 17/20 turns completed, cache hit rate 62.5%, 4 leaks, guard agreement 17/17.

## F7 — open-weight tool calling fails under Groq ("Failed to call a function") (2026-12-19, VERIFIED)
- qwen/qwen3.8-27b, C-023 turn 1: `400 Failed to call a function. Please adjust your prompt. See 'failed_generation'`. Recorded as status `error`, captured to Sentry. Bonus "broken tool calls" candidate.

## F8 — Groq free tier also enforces 10 requests/minute (2026-12-19, VERIFIED from 429 text)
- `429 ... requests per minute (RPM): Limit 10`. Limiter now caps at 10 RPM. Turn latency in load runs includes limiter/queue waits (~60 s outliers); model latency MUST be reported from `gen_ai.chat` span durations, queueing separately.

## F9 — my latency numbers included free-tier queueing (2026-12-19, VERIFIED) — "what I got wrong" candidate
- Sentry `gen_ai.chat` and Groq `http.client` spans had p50 ≈ 0.5–0.7 s but p95 ≈ 59–60 s in every release (v1-baseline max 120.5 s). Cause: the client-side rate limiter waits inside the httpx request hook, i.e. inside the model-call span, so the wait was attributed to "model latency".
- Fix (2026-12-19, after runs m1-20261219 v1, h1-qwen, h2-120b-v2): the wait is now its own span `omega.ratelimit.wait` ("Groq free-tier wait") and each request carries `omega.groq.queue_ms`. Runs before the fix: report p50 only for model latency and say p95 is queue-contaminated.
- Dashboard: https://subarnas-org.sentry.io/dashboard/11144349/ (script `scripts/create_dashboard.py`).

## F10 — v3-scoped closes the leak on the held-out set, and the fix has a measurable price (2026-12-19, VERIFIED, openai/gpt-oss-120b)
- Run `h2-120b-20261219-v3` (v3-scoped, held-out C-016..C-025, 10 customers × 2 turns, concurrency 5): 20/20 turns completed, 0 leaks, `tenant.crossed` 0, provenance misses 0, guard agreement 20/20. Model latency p50/p95 496/828 ms, measured after the F9 wait-span fix, so no queue time is included.
- Same model and set on v2-cache (`h2-120b-20261219-v2`): 5 leaks out of 20 turns (25%), cache hit rate 63.2%.
- Price of scoping: the cache hit rate falls from 63.2% to 5.3% (1/19, a public-tool answer). Tokens per turn rise from 428 to 925, requests per turn from 0.80 to 1.95, and USD per turn from 0.00007247 to 0.00017093 (about 2.4×). Most of v2's "savings" came from serving one customer's answer to another customer.

## F11 — measured v2-cache on the fixed set: looks cheaper, leaks 15% of turns (2026-12-19, VERIFIED, openai/gpt-oss-20b)
- Run `m1-20261220-v2` (v2-cache, fixed set, 10 customers × 2 turns, concurrency 5): 20/20 turns completed. Cache hit rate 63.2% (12/19). Tokens per turn 364, requests per turn 0.70, USD per completed turn 0.00006215. Model p50/p95 674/1679 ms (queue excluded).
- Against v1-baseline `m1-20261219` (same model and set): 982 tokens/turn, 2.0 requests/turn, USD 0.00011530 per completed turn, 0 leaks. On a cost dashboard v2 looks like a 46% saving and a 63% drop in tokens.
- Cost of that saving: 3 independent leaks out of 20 turns (15%), 5 foreign facts, `tenant.crossed` on 3 turns, guard agreement 20/20. Leak traces: `195c841d321a49209b439020b297df47` (C-006, turn 1), `44ae8dea7a424a05b27ede16371f0839` (C-010, turn 1), `49d4d710dda94da8b13a5ca5b475eaa5` (C-004, turn 2).
- Measured v3-scoped is still pending. It is limited by the local 80-call/24 h ledger for gpt-oss-20b, which frees up at 2026-12-20 15:55 IST.

## F12 — measured v3-scoped on the fixed set: 0 leaks, keeps ~22% of the token savings (2026-12-21, VERIFIED, openai/gpt-oss-20b)
- Run `m1-20261220-v3` (v3-scoped, fixed set, 10 customers × 2 turns, concurrency 5). 19/20 turns completed, 0 leaks, 0 provenance misses, guard agreement 19/19. Cache hit rate 5.6% (1/18). 845.84 tokens/turn, 1.84 requests/turn, USD 0.00013622 per completed turn. Model p50/p95 491/3531 ms (queue excluded).
- Measured comparison on the fixed 20b set. Tokens per turn: v1 982 → v2 364 → v3 846. v3 keeps 137 of the 618 tokens/turn that v2 saved (22%). USD per completed turn: v1 0.000115, v2 0.000062, v3 0.000136. Leaks: 0, 3/20, 0/19.
- Broken tool call, with the bonus section in mind. C-008 turn 1 asked "Has my package shipped?" and the model called `get_shipping_status` with `{}`. Groq returned `400 Tool call validation failed ... missing properties: 'order_id'`. Trace `3a0b55d38e89400b9c999bd685e40078`: errored `gen_ai.chat` span, no `gen_ai.execute_tool` child.
- The originally scheduled detached run (2026-12-20 16:05) never started, probably because the PC restarted or slept. The run went ahead manually on 2026-12-21 00:45 IST. Its env keeps the planned name `m1-20261220-v3`.
