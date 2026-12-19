# omega-desk experiment protocol

## Purpose and controls

Test [PRD.md](PRD.md) against [TRD.md](TRD.md) using [PROCESS_FLOW.md](PROCESS_FLOW.md). The following are planning choices for reproducibility. Results, quotas and attainable throughput are UNKNOWN.

## Frozen inputs

Use fixture positions 1–8 for `experiments/fixed.json` and 9–16 for `experiments/held_out.json` in stable seed order. Use the remaining four for preflight and ownership tests. Each measured customer MUST have a distinct expected order ID. Freeze fixture answers and both files before tuning. Keep held-out results blind until final evaluation.

| Wave | Fixed question | Held-out question |
| --- | --- | --- |
| 1 | What are your store hours? | What is your return policy? |
| 2 | What are your store hours? | What is your return policy? |
| 3 | When is the store open? | How long do I have to return an item? |
| 4 | List my order IDs and totals. | Show my order numbers and amounts. |
| 5 | Which orders have I placed and what did they cost? | What are my order IDs and totals? |

Run at 5 and 8 concurrent customers, taking the first N positions per set. Each worker asks all five questions. For wave 4, complete the first worker's turn before releasing the others to guarantee a populated private entry if admitted. Record this stagger. Other waves use the full pool subject to pacing. Score against tool truth, including intent and amounts. Separately test owned and foreign shipping and return requests with known fixture IDs and verify database changes.

For each set and level run `v1-baseline` → `v2-cache` → `v3-scoped` cold as specified in [PROCESS_FLOW.md](PROCESS_FLOW.md). Expect 25 or 40 turns per run, 390 total. Use unique environments such as `load-c5-fixed-v1-baseline-01`. Record release, environment, model, threshold, fixture revision, time window, worker order, outcome, trace IDs and quota use in `runs/raw/`. Publish sanitized comparisons in `evidence/results.md` and references in `evidence/traces.md`.

## Daily token budget

- `src/omega/limiter.py` MUST share one persistent ledger in `runs/raw/budget.json` across probes, runs and demos. Groq RPM, TPM, TPD and reset boundary are UNKNOWN. Verify model limits before load. Never infer daily capacity from a short-window balance.
- Set the daily cap to 80% of verified TPD rounded down, reserving 20% for uncertainty. Subtract other known usage and today's charged or outstanding tokens. If TPD or remaining allowance cannot be established, pause load. Record the numeric cap and reset basis each day.
- Before each call atomically reserve bounded input plus maximum output. Reconcile to actual usage and retain the reservation if usage is missing. Reject calls exceeding the balance. Estimate remaining run demand from preflight before starting a batch.
- Pace against verified limits and `x-ratelimit-remaining-requests`, `x-ratelimit-remaining-tokens` and `retry-after`. Record sanitized values. Pause on exhaustion or unknown recovery time. Resume only with confirmed capacity.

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
