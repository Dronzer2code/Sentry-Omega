# omega-desk experiment protocol

## Purpose and controls

Test [PRD.md](PRD.md) against [TRD.md](TRD.md) using [PROCESS_FLOW.md](PROCESS_FLOW.md). The following are planning choices for reproducibility. Measured results and attainable throughput are UNKNOWN.

## Frozen inputs

Freeze both files before tuning. Use a fresh database with 25 synthetic customers per run. Keep held-out results blind until final evaluation.

- Fixed (`experiments/fixed.json`) uses C-001 through C-015, two turns each on `openai/gpt-oss-20b`. Schedule one release per day. The 30-turn estimate is 60–90 requests. Use the same reduced prefix across releases (`--customers 13` gives 26 turns and 52–78 requests) when the upper estimate exceeds 80.
- Held-out (`experiments/held_out.json`) uses C-016 through C-025 with different wording. Run 20 turns per release on each of `openai/gpt-oss-120b` and `qwen/qwen3.8-27b` to check whether leaks recur across models. Compare models separately.
- Run `v1-baseline` → `v2-cache` → `v3-scoped` cold. Use five concurrent customers by default, configurable via `--concurrency`. Complete each wave before the next. Bypass caching for return mutations. Check answers against fixture ownership.
- Use a unique environment per run. Save `runs/raw/<env>-<variant>-<set>.jsonl`. Run `uv run python scripts/score.py` for `evidence/results.md` and reconcile traces before publication.

## Request and token limits

[Preflight](../evidence/preflight.md) verified 100 requests/day and 8,000 tokens/minute per model. Limit usage to 80 requests per rolling 24 hours per model across all runs. Use `scripts/load.py --dry-run` with the intended arguments first. Budget 2–3 requests per uncached turn and zero per hit. Allow for additional tool calls.

`src/omega/limiter.py` reserves each attempt in `runs/budget.json`, reconciles usage and paces against response headers. Stop on refusal or HTTP 429, retain incomplete records and check remaining capacity before restarting cold.

## Sentry proof and calculations

Select `leak-agent-backend`, one environment, full release and recorded interval. **Traces** means **Explore → Agents → Traces → open recorded trace ID**. **Calls** means **Explore → Agents → LLM Calls → open matching model span**. Verify hit-only trace visibility on day one. If absent from Agents, open the backend request by recorded trace ID in Sentry. Exact direct lookup UI and indexed query syntax UNKNOWN. Use individual spans and local arithmetic, retaining IDs for every row.

| Metric | Evidence and calculation per run |
| --- | --- |
| p50 / p95 latency | Traces, enclosing request duration in ms including hits. Sort successful turns and take ranks ceil(0.50 N) and ceil(0.95 N), one-based. Exclude driver queue time. |
| Tokens/turn | Calls, sum input plus output tokens across all chat spans per trace, divide run total by successful turns. Do not add reasoning or cache-read subsets again. |
| Cost/turn | Calls, sum verified `gen_ai.cost.total_tokens` in USD across chat spans divided by successful turns. Record dated rates and any override. Label as estimated equivalent cost. |
| Cache hit rate | Sentry Caches insights and Traces, count `cache.get` with `cache.hit=true` divided by all reads. No reads means N/A. |
| Cross-customer leaks | Explore → Agents → Conversations for the caller, then Traces for source and recipient. Compare `tenant.crossed`, caller and hit source against delivered facts and fixture ownership. Count turns delivering a foreign private fact, including any unflagged cases. Report blocked flags separately. |
| Provenance misses | Traces, sum request `omega.provenance.missing` and count turns above zero. Independently rescore delivered facts against caller evidence. Report delivered misses separately. |

A verified hit with no chat has zero tokens and cost. Missing usage on a chat is UNKNOWN. Reconcile one request per scheduled turn and report errors, 429s and incorrect replies separately. Exclude incomplete runs from headline comparisons. Compare within set and concurrency. For mean tokens/turn report savings as 1 − v2/v1 and retained savings as (v1 − v3)/(v1 − v2), using release order. Mark nonpositive denominators N/A. Never tune on held-out results.
