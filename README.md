# Omega Desk

Omega Desk is a synthetic customer support agent traced with Sentry Agent Tracing. To save tokens on repeated questions, I added a semantic cache. When C-002 asked “where's my order?”, the cache returned C-001’s orders in about 7 ms with zero model tokens. The fix separates customers before searching the cache, limits reuse to public answers and checks each reply against authorized tool results. See the [paired traces and findings](evidence/findings.md). [Watch the demo video](https://youtu.be/tIh0o3zhBT4) · [Read the DEV post](https://dev.to/c0demafia/7-ms-0-tokens-sentry-showed-me-id-sent-the-right-orders-to-the-wrong-customer-33lk).

## Three releases

- **`omega-desk@v1-baseline`** invokes the agent on every turn. Private tools check ownership using the caller’s ID.
- **`omega-desk@v2-cache`** shares answers across customers based on question similarity alone (cosine ≥ 0.90). A hit skips the tools and their ownership checks. The guard reports violations but allows delivery.
- **`omega-desk@v3-scoped`** searches only the caller’s cache and stores only verbatim public tool answers about hours or return policy. It discards suspect hits and tries the agent again. If the fresh reply fails verification, it returns a fallback.

## One turn in Sentry

```mermaid
flowchart TD
    Q["Question · omega.turn"] --> C{"cache.get"}
    C -->|Hit| H["Cached answer"]
    C -->|Miss| A["Agent · gen_ai.invoke_agent"]
    Q -->|Baseline or return action| A
    A --> M["Groq · gen_ai.chat"]
    M --> T["Tools · gen_ai.execute_tool"]
    T --> M
    M --> G{"Provenance guard · omega.provenance"}
    H --> G
    G -->|Accepted hit| I["Record hit · gen_ai.invoke_agent"]
    I --> R["Answer"]
    G -->|Eligible fresh reply| P["cache.put"]
    P --> R
    G -->|No write or fallback| R
    G -->|Rejected hit in v3| A
```

The demo and load driver use `omega.turn` as the root. FastAPI uses its server span instead. On a hit, the app records a zero-token `gen_ai.invoke_agent` span with `omega.served_from=cache` so the reply appears in Conversations. There is no chat or tool call.

## Quickstart

Use [uv](https://docs.astral.sh/uv/) and Python 3.13 from the repository root. Copy the template only on first setup.

**Windows PowerShell**

```powershell
uv sync
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

**Bash**

```bash
uv sync
test -e .env || cp .env.example .env
```

Configure `GROQ_API_KEY`, `GROQ_MODEL`, `SENTRY_DSN_BACKEND` and `SENTRY_ENVIRONMENT` in the ignored `.env`. Use a FastAPI project for the backend. `SENTRY_DSN_WEB` is optional for browser telemetry. Use the development model `openai/gpt-oss-120b` for chat and reserve `openai/gpt-oss-20b` for measured runs.

The remaining commands work in both shells. Reset recreates the local SQLite tables with 20 synthetic customers. Tests use fake service calls.

```sh
uv run python -m omega.data --reset
uv run pytest -q
```

### Reproduce the leak and fix

These demos call Groq and send traces to Sentry. FastEmbed downloads the local embedding model on first use.

```sh
uv run python scripts/leak_demo.py v2-cache
uv run python scripts/leak_demo.py v3-scoped
```

Compare the **C-002** lines. In the [recorded demo](evidence/findings.md), v2 printed `hit=True src=C-001 crossed=True` and returned ORD-1001 and ORD-1002. In v3, C-002 received its own orders, ORD-1003 through ORD-1005. Each line includes a trace ID.

### Load and scoring

Start with a dry run. The fixed set with 13 customers gives 26 turns at concurrency 5 and an estimated 52–78 requests without hits.

```sh
uv run python scripts/load.py --variant v1-baseline --set fixed --customers 13 --model openai/gpt-oss-20b --env fixed-v1 --dry-run
```

When the remaining budget covers the estimate, run the same command without `--dry-run`. Repeat the dry run and live run for `v2-cache` and `v3-scoped` on separate budget days. Use a fresh `--env` each time and keep the other inputs fixed. See the [experiment plan](docs/EXPERIMENT_PLAN.md) for the held-out set.

```sh
uv run python scripts/score.py --offline
```

Scoring reads `runs/raw/*.jsonl` and replaces [evidence/results.md](evidence/results.md). It compares foreign facts in delivered answers with guard flags. For Sentry cost estimates, add `SENTRY_AUTH_TOKEN` and `SENTRY_ORG` to `.env` and omit `--offline`. The cost query targets `leak-agent-backend`.

### Local chat

```sh
uv run uvicorn omega.api:app --port 8000
```

Open [localhost:8000](http://localhost:8000/). Chat defaults to `v1-baseline`. Set `OMEGA_VARIANT` in `.env` and restart to change releases. Keep the intentionally unsafe v2 local.

## Groq free tier

On my free-tier account I measured **10 requests/minute, 8,000 tokens/minute and 100 requests/day per model**. The [limiter](src/omega/limiter.py) reserves each request, including tool follow-ups, in `runs/budget.json`. It checks rolling minute totals, reconciles estimated tokens with actual usage, respects remaining balances and `Retry-After`, and caps each model at 80 requests per rolling 24 hours. A hit uses no requests. The dry run estimates demand without checking the live balance.

## Find a leak in Sentry

In Explore, select the backend project and run interval. Filter spans by release, or group the first query by `release` after removing its release filter.

```text
span.op:omega.turn release:omega-desk@v2-cache tags[tenant.crossed,boolean]:true
span.op:omega.turn release:omega-desk@v3-scoped tags[tenant.crossed,boolean]:true
```

Open a trace and compare `omega.customer_id` with `omega.cache.source_customer_id`. Check `cache.hit`, `omega.cache.scope` and `gen_ai.conversation.id`. On misses, inspect `gen_ai.usage.input_tokens` and `gen_ai.usage.output_tokens` on each chat span.

`omega.provenance.missing` counts unsupported order IDs, emails and amounts. A crossing flag can survive a blocked reply, so verify the delivered answer before counting a leak.

For the **`tenant.crossed:true` monitor**, use the verified boolean filter `tags[tenant.crossed,boolean]:true` on backend spans with `count(span.duration) > 0` over five minutes. [Preflight](evidence/preflight.md) verified the configuration and filter. Alert firing remains UNKNOWN.

## Safety

Use synthetic data only. Sentry captures prompts and replies with `data_collection={"gen_ai": {"inputs": True, "outputs": True}, "http_headers": {"request": {"mode": "allowlist", "terms": []}}, "http_bodies": [], "stack_frame_variables": False}`. OpenAI’s tracing exporter is disabled. Keep secrets only in the ignored `.env` and out of prompts, traces, logs, screenshots and Git.

## Repository layout

```text
src/omega/    Agent, tools, cache, guard, telemetry, limiter and API
scripts/      Demo, load driver, scoring and Sentry checks
experiments/  Fixed and held-out questions
evidence/     Preflight, findings and results
tests/        Offline tests
web/          Local chat page
docs/         Design and experiment protocol
```

**AI disclosure** — Built with Claude Code and OpenAI Codex under my direction (solo author).

**License** — [MIT](LICENSE), copyright 2026 Dronzer2code.
