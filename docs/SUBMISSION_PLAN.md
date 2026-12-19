# omega-desk DEV submission

## Purpose

Turn [EXPERIMENT_PLAN.md](EXPERIMENT_PLAN.md) evidence into one English entry on 2026-12-26. Follow [CONTEXT.md](CONTEXT.md) for contest rules and sources and [TRD.md](TRD.md) for names. Draft in `submission/post.md`. Replace placeholders only with verified measurements.

## Title options

- I cut my agent’s tokens by X%. Sentry showed customer B reading customer A’s order.
- Zero tokens, one wrong customer. How Sentry traced my fastest reply.
- If no leak is confirmed, use “What Sentry showed when I tested a support agent with 8 customers” only after that run.

## DEV outline

Use these headings verbatim in order. Aim for 1,800–3,600 words.

### What I Built

Introduce the synthetic support agent, the single-user blind spot and the three-release hypothesis. Verify and cite relevant incident and research links from [CONTEXT.md](CONTEXT.md). Distinguish cache mechanisms and omit third-party attack instructions.

### Demo

Embed the narrated video and preview GIF. Identify the synthetic customers and the question to follow.

### Code

Link [Sentry-Omega](https://github.com/Dronzer2code/Sentry-Omega), reproducible README instructions, frozen inputs and sanitized trace index.

### How I Traced My Agent with Sentry

Explain the tested harness, model, integrations, conversation grouping, user isolation, cache spans, privacy controls and cost verification. Show how a hit stays observable without an agent invocation.

### What the Traces Showed

- **Performance** — compare all six metrics by release, concurrency and set. Include denominators, errors and estimated pricing.
- **What went wrong** — follow a source reply into the recipient trace. Explain the missing model and tool spans and the assumption that question similarity implied permission.
- **How I fixed it** — show the namespace, public-only admission, provenance guard and monitor outcome. Compare retained savings and remaining overhead. State what the test cannot prove.

### Traces and Screenshots

Pair each numbered image with a trace ID or run filter, a specific observation and its implication. Include readable images for reviewers without Sentry access.

### Bonus

Show Conversations and repeated baseline token use. Mention broken tool calls only if observed. Disclose AI assistance with planning and any subsequent coding, analysis or writing. Identify what the author independently tested.

## Capture list

Save sanitized images under `submission/media/` using these filenames.

| File | Shot |
| --- | --- |
| `01-baseline.png` | Baseline waterfall with agent, model, token usage and private tool. |
| `02-performance.png` | AI Agents Overview and matched release filters showing measured changes. |
| `03-source.png` | First customer's conversation, order and cache write. |
| `04-hit.png` | Recipient request with mismatched source, cache hit, flags and full span tree. |
| `05-scoped.png` | Same question with scoped lookup, authorized result and provenance count. |
| `06-monitor.png` | Monitor test and alert if verified. Otherwise document the blocker. |
| `07-control.png` | Scoped public hit and Caches insights. |

Record `submission/media/demo.mp4` (2 min 30 s). Show the question and customers (0–15 s), baseline waterfall (15–40 s), performance comparison (40–60 s), source and recipient traces (60–100 s), scoped rerun and monitor status (100–130 s), held-out results and repository (130–150 s). For `submission/media/preview.gif` show the source order (0–7 s), recipient hit (7–17 s) and scoped outcome (17–25 s). Adapt narration to actual findings.

## Judging and publish gate

| Criterion | Proof |
| --- | --- |
| Meaningful Agent Tracing | Shots 01, 04 and 05 link tool evidence to the fix. |
| Clear explanation | Annotated trace pairs, metric definitions and narrated comparison. |
| Originality and creativity | Concurrent customers expose the isolation risk behind token savings. |

- [ ] Reconcile claims, images and trace IDs with both sets. Remove unsupported claims and all placeholders.
- [ ] Inspect media and repository for secrets and real data. Test links and playback while signed out.
- [ ] Verify template headings, disclosure, English, `#sentrychallenge` and `#devchallenge`. Treat `dronzer2code` as solo pending confirmed collaborators.
- [ ] Publish once on 2026-12-26 with author authorization. Record the public URL in `submission/published.md`. Verify rendering before 2026-12-27 23:59 PST. Document any post-deadline commits in `README.md`.
