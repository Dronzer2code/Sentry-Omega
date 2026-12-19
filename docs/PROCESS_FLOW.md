# omega-desk execution order

## Purpose

Apply the [TRD.md](TRD.md) release and telemetry contracts to [MVP.md](MVP.md). [EXPERIMENT_PLAN.md](EXPERIMENT_PLAN.md) defines inputs, limits and scoring.

## One request

```mermaid
flowchart TD
  A[Bind caller and conversation on request span] --> B{Baseline or mutation test?}
  B -->|Yes| M[Invoke agent]
  B -->|No| C[cache.get in release namespace]
  C --> D{Eligible hit?}
  D -->|Yes| E[Read answer and source evidence]
  D -->|No| M
  M --> F[Chat and authorized tool loop]
  F --> G[Check candidate provenance]
  E --> G
  G --> H{Unsafe in v3-scoped?}
  H -->|Hit| M
  H -->|Fresh answer| I[Block and record failure]
  H -->|No| J[cache.put only on eligible fresh answer]
  J --> K[Deliver and record outcome]
  I --> L[Close request trace]
  K --> L
```

Preserve flags from rejected candidates through completion. A normal hit MUST skip the agent entirely. Every model attempt MUST pass the limiter. On 429, record the failure, pause dispatch per header and mark the affected run incomplete. Never silently replace a failed turn.

## Load and release order

1. Validate the day-one gates in [TASKS.md](TASKS.md). Freeze the workload, model, threshold, pacing and fixture snapshot. Run ownership and mutation checks on separate state.
2. For each fixed-set concurrency level, run `v1-baseline` → `v2-cache` → `v3-scoped`. Repeat that sequence for held-out cases only after freezing all tuning.
3. Before each run restore SQLite, clear cache and histories, set full release and fresh environment, then start the backend. Keep all three versions on identical initial data.
4. Start one worker per assigned customer. Complete each wave before the next. Preserve each worker's conversation ID across turns. Keep the cache warm inside a run only.
5. Join delivered answers to fixture truth and Sentry trace IDs. Reconcile coverage, failures and budget before advancing. Preserve incomplete runs separately. A rerun MUST start cold under a new environment.
6. Compare matched runs and capture the source trace, foreign hit and scoped counterpart. Use [SUBMISSION_PLAN.md](SUBMISSION_PLAN.md) for publication.
