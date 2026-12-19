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
