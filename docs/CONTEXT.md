# CONTEXT.md

## PURPOSE

Single source of truth for WHY this project exists and WHAT constraints come from outside the code.
Every other document in `docs/` depends on this file. Read it first.

Related documents (in reading order):
`docs/CONTEXT.md` → `docs/PRD.md` → `docs/MVP.md` → `docs/TRD.md` → `docs/PROCESS_FLOW.md` → `docs/EXPERIMENT_PLAN.md` → `docs/SUBMISSION_PLAN.md` → `docs/TASKS.md`.
Documentation rules: `AGENT.md` (project root).

## CONTEXT: THE CONTEST

- Contest: DEV "Sentry Agent Tracing Challenge". Page: https://dev.to/challenges/sentry-2026-12-02
- Prompt: "Pick an AI agent, trace it with Sentry Agent Tracing, and write about what the traces showed." The post MUST cover: (1) how the agent performs (latency, tokens, cost), (2) what went wrong, (3) how it was fixed.
- Submission MUST:
  - send agent traces to Sentry: model calls, tool calls, token usage;
  - use those traces to show how the agent is set up, how it performs, how it was debugged;
  - include traces, Sentry screenshots, a brief write-up;
  - include a demo: video or working link.
- Bonus section in the template: use Conversations view, find broken tool calls, spot wasted tokens.
- Judging criteria: (1) meaningful use of Sentry Agent Tracing, (2) how clearly the traces are explained, (3) originality and creativity.
- Hint from organizers: "Projects on open-weight models and open-source harnesses fit well."
- Prizes: 3 winners × $1,000. One entry per person. Teams up to 4.
- Dates: started 2026-12-09. Submission deadline 2026-12-27 23:59 PST (2026-12-28 07:59 UTC). Winners 2027-01-07.
- Rule: all work MUST be created during 2026-12-09 → 2026-12-27. Commits after the deadline MUST be noted in README.
- Required post tag: `#sentrychallenge` (plus `#devchallenge`). Post MUST be English.
- Sentry plan: free Developer plan includes Agent Tracing. AI dashboards: Dashboards → AI Agents (Overview, Models, Tools). Explore → Agents has Conversations, Traces, LLM Calls tabs.

## CONTEXT: COMPETITION ANALYSIS (as of 2026-12-19)

- 333 entries already published (~40/day; expect 600+ by deadline).
- Saturated themes (share of titles): token waste 33%, broken tool calls 15%, loops/retries 14%, "200 OK but silent failure" 14%, hallucination 11%.
- Already taken — MUST NOT be the main story: Ollama `num_ctx` truncation; chat template dropping tools; timestamp breaking prompt cache; wrong `cached_tokens` cost; idempotency / double booking; stop button not cancelling a run; MCP server failing silently; client retries producing duplicate side effects.
- Untouched in all 332 entry bodies: load testing with many users, semantic caching (0 mentions), one user's data reaching another user. Session Replay used by only 5 entries.
- Strongest existing entry ("Night Shift", https://dev.to/uptimearchitect/a-chat-template-silently-dropped-my-agents-tools-sentrys-token-counts-caught-it-37n4): benchmark with held-out blind cases, custom span attribute + Sentry monitor, trace IDs in repo, narrated video. This is the quality bar.

## CONTEXT: WHAT PAST SENTRY-JUDGED WINNERS HAD

1. A root cause that surprises the reader (not "it used too many tokens").
2. Before/after shown inside Sentry, separated by release or environment.
3. A section admitting own mistakes ("what I got wrong", "what I'm not claiming").
4. Measurements on a fixed set plus a held-out set, presented in tables.
5. The submission template headings used exactly.
6. Length 1.8k–3.6k words. Reaction counts did not decide wins.
7. Privacy-aware instrumentation stated explicitly.
8. Title formula: concrete number + contradiction.

## OBJECTIVE: THE CHOSEN IDEA

Thesis: every other entry traces an agent used by ONE person. Production has many users. The most common "wasted tokens" fix — a response / semantic cache — can serve customer A's private answer to customer B. Single-user testing never shows it. Sentry Agent Tracing does.

Story arc (fixed; other docs MUST implement exactly these three releases):
- `v1-baseline`: support agent, no cache. Load test shows performance and wasted tokens on near-duplicate questions.
- `v2-cache`: add a semantic cache keyed only on the customer's question text. Tokens, cost, latency drop. Dashboards look perfect.
- Discovery: in Sentry, customer B's conversation contains customer A's order. That turn has 0 tokens, no model span, no tool span — only a cache hit. The cheapest, fastest trace is the leak.
- `v3-scoped`: cache namespace includes customer id (outside the embedding); only answers built from public tools are cacheable; a provenance guard checks every order id / email / amount in an answer came from a tool result fetched for the same customer, and flags `tenant.crossed=true`; a Sentry monitor alerts on it.
- Rerun the same load and a held-out set. Report honest trade-off: v3 keeps most savings with 0 leaks.

Working title: "I cut my agent's token bill X% with a cache. Sentry showed customer B reading customer A's order."

## EVIDENCE THAT THE PROBLEM MATTERS (cite in the post)

- LiteLLM CVE-2026-89032: semantic cache tenant-isolation bypass, cached responses leaked across tenants; CVSS 7.7–8.7; fixed in 1.101.0-rc.1; adds `semantic_cache_scope` (`end_user`). https://www.vulncheck.com/advisories/berriai-litellm-rc-1-tenant-isolation-bypass-via-semantic-cache-layer
- Spring AI CVE-2026-59308: semantic cache cross-tenant isolation bypass via SHA-256 truncation. https://spring.io/security/cve-2026-59308
- Cloudflare GLM-5.3 (disclosed 2026-10-26): KV cache served other users' prompts in 155 responses. Rebuild write-up: https://dev.to/frankchu/cloudflares-glm-53-leaked-other-users-prompts-through-its-kv-cache-i-rebuilt-the-bug-in-30-2j3g
- ChatGPT 2023-03-20: redis-py asyncio bug under request cancellations showed users other users' chat titles and some payment data (1.2% of Plus subscribers). https://openai.com/index/march-20-chatgpt-outage
- Gu et al., "Auditing Prompt Caching in Language Model APIs", ICML 2025: 7 of 8 caching API providers shared caches globally. https://arxiv.org/abs/2502.07776
- Design write-up: https://tianpan.co/blog/2026-04-23-semantic-cache-cross-user-leak
- Community demand: commenters on other entries asked for "check that the answer's number appears in some tool output" — the provenance guard does this per customer.

## DECISIONS ALREADY MADE

- Repository: https://github.com/Dronzer2code/Sentry-Omega (local path `D:\Web\sentry`). Product/service name: `omega-desk`.
- Language: Python. Package manager: `uv`. OS of the dev machine: Windows 11.
- Model provider: Groq FREE tier, OpenAI-compatible endpoint `https://api.groq.com/openai/v1`. Open-weight models only.
- Embeddings for the cache: local model (no API key).
- Data: synthetic customers only. 20 customers.
- Sentry projects (already created, org team `#subarnas-org`): `leak-agent-backend` (platform FastAPI; Error monitoring, Tracing, Logging) and `leak-agent-web` (Browser JavaScript; Tracing, Session Replay).
- Web chat page + Session Replay: OPTIONAL. Build only if the core story is complete by 2026-12-23.
- LiteLLM CVE reproduction: NOT in scope (not requested).
- Secrets live only in `.env` (gitignored). `.env.example` lists variable names.

## CONSTRAINTS

- Groq free tier rate limits: UNKNOWN exact values. The system MUST read `x-ratelimit-*` response headers and pace requests client-side. Concurrency MUST stay at 5–8 simulated customers. A daily token budget MUST be enforced.
- 429 responses MUST be traced but MUST NOT become the main story (retries are saturated).
- MUST NOT send real personal data anywhere. MUST NOT put secrets in traces.
- MUST NOT describe attack steps against real third-party services.

## UNRESOLVED

- Team members and DEV handles besides `dronzer2code`: UNRESOLVED (treat as solo until told otherwise).
- Groq free-tier RPM / TPM / TPD per model: UNKNOWN (measure from response headers).
- Whether Sentry prices Groq model names automatically: UNKNOWN (verify; else set `gen_ai.cost.*` from Groq public prices).
