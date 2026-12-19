# omega-desk build backlog

## Purpose

Execute in ID order under [CONTEXT.md](CONTEXT.md), [PRD.md](PRD.md) and [MVP.md](MVP.md). Inputs below use **TRD** for [TRD.md](TRD.md), **Flow** for [PROCESS_FLOW.md](PROCESS_FLOW.md), **Experiment** for [EXPERIMENT_PLAN.md](EXPERIMENT_PLAN.md) and **Submission** for [SUBMISSION_PLAN.md](SUBMISSION_PLAN.md). Paths are relative to repository root. Outputs are planned, not existing evidence.

## 2026-12-19 — go/no-go checks

| ID | Goal | Inputs | Outputs | Done when | Depends on |
| --- | --- | --- | --- | --- | --- |
| T01 | Verify agent spans and tokens | TRD runtime, local `.env`, verified probe allowance | `pyproject.toml`, `uv.lock`, `scripts/preflight.py`, `evidence/preflight.md` | A bounded synthetic call shows one agent tree, conversation ID and matching model token counts in Sentry. Record usage, actual integration names and pricing status. | None |
| T02 | Verify Groq tool calling | TRD candidate, T01 probe | `scripts/preflight.py`, `evidence/preflight.md` | Chosen open-weight model calls the public hours tool and consumes its result. Tool span visible. | T01 |
| T03 | Verify limiter inputs | Experiment budget, probe responses | `scripts/preflight.py`, `evidence/preflight.md` | Read both remaining balances, test retry-after parsing with a fixture and record verified limits or UNKNOWN. | T01 |
| T04 | Verify cache visibility | TRD cache attributes | `scripts/preflight.py`, `evidence/preflight.md` | Write and hit appear in Caches and a hit-only request is locatable by trace ID. Record conversation visibility and exact lookup path. | T01 |
| T05 | Verify custom attribute monitor | TRD alert, synthetic true and false requests | `evidence/preflight.md` | Record whether a Sentry monitor accepts the condition and fires on true only. Save proof or explicit NO-GO. | T01 |
| T06 | Decide readiness | Five check results | `evidence/preflight.md` | Record GO or NO-GO per capability. Retest failures, including fallback harness if needed. Block dependent work until verified. Never claim an unavailable alert. | T01–T05 |

## 2026-12-20 — baseline

| ID | Goal | Inputs | Outputs | Done when | Depends on |
| --- | --- | --- | --- | --- | --- |
| T07 | Seed fixtures and bind tools | TRD data and tool contracts | `src/omega/data.py`, `data/omega.sqlite`, `src/omega/tools.py`, `tests/test_tools.py` | Two seeds agree for 20 customers. Foreign reads and returns fail without mutation. Owned returns change state. | T06 |
| T08 | Enforce quota | T03, Experiment | `src/omega/limiter.py`, `tests/test_limiter.py`, `runs/budget.json` | Concurrent reservations, restart, missing usage and simulated 429 preserve cap and pacing. Include probes. | T03, T06 |
| T09 | Wire v1-baseline | TRD, Flow | `src/omega/api.py`, `src/omega/agent.py`, `src/omega/telemetry.py`, `tests/test_api.py` | Parallel callers retain separate users and conversations. No cache spans. A simulated 429 is traced without secrets. | T07, T08 |

## 2026-12-21 — workload and discovery

| ID | Goal | Inputs | Outputs | Done when | Depends on |
| --- | --- | --- | --- | --- | --- |
| T10 | Freeze inputs and build driver | Experiment, Flow | `experiments/fixed.json`, `experiments/held_out.json`, `scripts/load.py`, `scripts/score.py`, `tests/test_load.py` | Dry run estimates 2–3 requests per miss against 80/day/model. Tests validate disjoint cohorts, counts, wave order, cold starts and detection of an unflagged foreign answer. | T09 |
| T11 | Observe provenance and implement v2-cache | TRD, T10 fixed cases | `src/omega/cache.py`, `src/omega/provenance.py`, `src/omega/api.py`, `tests/test_cache.py`, `tests/test_provenance.py`, `pyproject.toml`, `uv.lock` | Controlled two-caller test records foreign hit without chat or tool spans. Unsupported amount alone produces a miss without false ownership attribution. | T10 |

## 2026-12-22 — isolation

| ID | Goal | Inputs | Outputs | Done when | Depends on |
| --- | --- | --- | --- | --- | --- |
| T12 | Enforce v3-scoped | TRD, Flow, T11 regression | `src/omega/cache.py`, `src/omega/provenance.py`, `src/omega/api.py`, `tests/test_cache.py`, `tests/test_provenance.py` | Same-caller public hits work. Private and mixed responses never enter cache. Injected foreign IDs, emails and unsupported amounts cannot escape. | T11 |
| T13 | Validate telemetry and freeze settings | T06, Experiment | `src/omega/telemetry.py`, `evidence/preflight.md` | Verify trace joins, cost basis, alert result and exact filters. Freeze model, threshold and fixture revision before scoring. | T12 |

## Comparison across budget days

Start after T13. Use five concurrent customers and at most 80 requests per rolling day per model. Completion date UNRESOLVED.

| ID | Goal | Inputs | Outputs | Done when | Depends on |
| --- | --- | --- | --- | --- | --- |
| T14 | Run fixed matrix | Experiment, Flow | `runs/raw/*-fixed.jsonl`, `evidence/results.md`, `evidence/traces.md` | Run one release per day on `openai/gpt-oss-20b`. Reconcile 15 × 2 turns per release or reduce to 13 × 2 for the 90-request upper estimate. | T13 |
| T15 | Run blind matrix | Frozen settings, held-out cases | `runs/raw/*-held_out.jsonl`, `evidence/results.md`, `evidence/traces.md` | Reconcile 10 × 2 turns per release on each of `openai/gpt-oss-120b` and `qwen/qwen3.8-27b`. Record failures and retained savings without retuning. | T14 |

## 2026-12-24 — evidence

| ID | Goal | Inputs | Outputs | Done when | Depends on |
| --- | --- | --- | --- | --- | --- |
| T16 | Optional browser demo | MVP cutoff, TRD | `web/index.html`, `src/omega/api.py` | Synthetic Replay links to backend trace, or skip if cutoff missed. | T15 |
| T17 | Capture proof | Submission shot list, trace index | `submission/media/01-baseline.png`, `submission/media/02-performance.png`, `submission/media/03-source.png`, `submission/media/04-hit.png`, `submission/media/05-scoped.png`, `submission/media/06-monitor.png` if verified, `submission/media/07-control.png` | Readable sanitized shots agree with trace IDs and measured findings. | T15 |

## 2026-12-25 — submission assets

| ID | Goal | Inputs | Outputs | Done when | Depends on |
| --- | --- | --- | --- | --- | --- |
| T18 | Record demo | Submission timings, T17 | `submission/media/demo.mp4`, `submission/media/preview.gif` | Narrated video plays for 2–3 minutes and GIF for 25 seconds. | T17 |
| T19 | Draft and document | Submission, results, tested commands | `submission/post.md`, `README.md` | Reproduction instructions pass a clean setup check. All headings, evidence, citations and AI disclosure present. | T18 |

## 2026-12-26 — publication

| ID | Goal | Inputs | Outputs | Done when | Depends on |
| --- | --- | --- | --- | --- | --- |
| T20 | Check and publish once | Submission checklist, approved draft and author authorization | `submission/published.md` | Verify public DEV URL, tags, embeds and repository access while signed out. Record URL and date. | T19 |
