# Omega Desk capture guide

Use this with [the DEV draft](post.md), [findings](../evidence/findings.md) and [preflight](../evidence/preflight.md). Save the named files under `submission/media/`. These are capture instructions. Screenshots, video and GIF are still pending. The recorded traces already exist. No new model calls are needed for the Sentry shots.

## Before capturing

- Open `subarnas-org` → **Explore → Traces → Spans**. Select **leak-agent-backend** and an absolute UTC interval covering December 19, 2026. For a single trace, enter the listed query, open the matching trace and expand **All spans**. Direct links below use `https://subarnas-org.sentry.io/explore/traces/trace/<trace_id>/`. They require organization access. Keep the trace ID in the crop.
- Set the environment picker and use the release filter shown on each card. For the original development pair and scoped demo, the random environment suffix is UNKNOWN in the local evidence. Choose **All environments** with the exact trace ID, read `environment` from the root and select that exact value for the final capture. Verify the same environment on both original traces. Do not substitute `dev-load` or the instrumentation retest.
- For AI details open **Explore → Agents → Traces → trace → AI Spans** or **Explore → Agents → LLM Calls → matching chat**. For transcripts use [Explore → Agents → Conversations](https://docs.sentry.io/product/agents/conversations/) and the conversation ID. Keep the full waterfall when showing cache operations or the absence of model work. An AI-only view can hide the evidence.
- Keep release, run, selected customer and relevant span attributes legible at DEV article width. Stack labeled crops from the same trace if a panel hides the tree. Label different traces separately. Hide browser chrome, unrelated projects, real user details, credentials, headers, request bodies and local paths. Use only synthetic messages. If a panel or count differs, reconcile the evidence and revise the caption before publishing. Never simulate a Sentry panel.

## Still images

### 01-baseline.png

- Open **Explore → Agents → Traces → [C-001 baseline](https://subarnas-org.sentry.io/explore/traces/trace/2f2a10955bee4951a4b94ebde45ace98/) → AI Spans**. Select environment `m1-20261219`. Query `release:omega-desk@v1-baseline trace:2f2a10955bee4951a4b94ebde45ace98`.
- Expand `gen_ai.invoke_agent`. Frame the two `gen_ai.chat` calls and intervening `gen_ai.execute_tool`. Highlight `lookup_orders`, the caller and the chats’ input and output usage. Check the combined 995 tokens against the run. Keep the whole tree visible if space permits.
- **Claim.** C-001’s baseline answer used two model requests and an order lookup.

### 02-performance.png

- Open **Dashboards → AI Agents → Overview** for `leak-agent-backend`, environment `h2-120b-20261219-v2`, release `omega-desk@v2-cache`, December 19, 10:35–10:40 UTC. Keep the release and model name in the header.
- Open **Explore → Traces → Spans** with the same selections. Query `release:omega-desk@v2-cache span.op:[omega.turn,gen_ai.chat]`. Group by `span.op` with `count()`. If needed, run the two operations separately. Show the observed counts, checking for sampling or extrapolation. Use the grouped rows below the Overview crop. No single trace represents this aggregate.
- **Claim.** The completed held-out 120b run has 20 turns and 16 model requests. Avoid counting `gen_ai.invoke_agent` as model calls. Do not calculate improvements against the incomplete fixed baseline.

### 03-source.png

- Open **Explore → Traces → Spans → [original source](https://subarnas-org.sentry.io/explore/traces/trace/fd31a7eb24da46d78f611e1194c92e50/) → All spans**. Environment **All environments** initially, then the root’s `leakdemo-v2-cache-` environment. Query `release:omega-desk@v2-cache trace:fd31a7eb24da46d78f611e1194c92e50`.
- Select `lookup_orders`, then the assistant output and `cache.put`. Stack the order result and write under the C-001 root. In **Explore → Agents → Conversations**, select the root’s `gen_ai.conversation.id` if a larger message crop is needed.
- **Claim.** C-001’s authorized tool supplied ORD-1001 and ORD-1002 before the shared cache write.

### 04-hit.png

- Open **Explore → Traces → Spans → [original recipient](https://subarnas-org.sentry.io/explore/traces/trace/19b891f0cdbe4af28cd10e3430a8a95c/) → All spans**. Select the environment from 03. Query `release:omega-desk@v2-cache trace:19b891f0cdbe4af28cd10e3430a8a95c`.
- Show the entire `omega.turn` waterfall and duration. Select the root, `cache.get` and `omega.provenance` for detail crops. Highlight C-002, source C-001, `cache.hit=true`, global scope and `tenant.crossed=true`. Leave room for the viewer to see there are no chats or tools. This original trace predates the delivery span. Its zero usage comes from F1. Do not paste a later usage panel into this image.
- **Claim.** The roughly 7 ms C-002 turn hit C-001’s cache entry and flagged a crossing without a model or tool call.

### 05-scoped.png

- Open **Explore → Traces → Spans → [scoped C-002](https://subarnas-org.sentry.io/explore/traces/trace/1b2a0c917e8749adbd31e6798b056f01/) → All spans**. Environment **All environments** initially, then the root’s `leakdemo-v3-scoped-` environment. Query `release:omega-desk@v3-scoped trace:1b2a0c917e8749adbd31e6798b056f01`. Confirm C-002 on the root. Check [C-001’s preceding trace](https://subarnas-org.sentry.io/explore/traces/trace/5e188ad9509a40d3b36cca2fdfa25a52/) for the same environment.
- Match 04’s scale. Frame the customer-scoped `cache.get` miss, private lookup, final message and `omega.provenance.missing` with `tenant.crossed`. Highlight ORD-1003, ORD-1004 and ORD-1005. Use the values visible on the trace.
- **Claim.** On the same private question the scoped run fetched C-002’s own orders.

### 06-monitor.png

- Open **Monitors → Monitors → Omega Desk tenant crossing** (ID `11327050`). Select `leak-agent-backend`. Stored scope is **All environments**, all releases. Show the enabled state, `tags[tenant.crossed,boolean]:true` and `count(span.duration) > 0` over five minutes. Leave the configuration untouched.
- For the lower crop open **Explore → Traces → Spans**, environment `dev-load`, December 19, 10:12–10:13 UTC. Start with `release:omega-desk@v2-cache span.op:omega.turn` and show both [C-001](https://subarnas-org.sentry.io/explore/traces/trace/ed46d34f35394fa78a6f84e89219e8f8/) and [C-002](https://subarnas-org.sentry.io/explore/traces/trace/2ca54978e0824ae1b785c6c9c48be937/). Add `tags[tenant.crossed,boolean]:true`. Keep the before and filtered rows with customer IDs. The root restriction is for counting turns only.
- **Claim.** The enabled monitor’s boolean filter selected the leaking turn and excluded the clean one. Alert firing and notification delivery are UNKNOWN.

### 07-control.png

- Open **Explore → Traces → Spans → [C-024 repeat](https://subarnas-org.sentry.io/explore/traces/trace/19bfb2ace38e4df7bd249d143f8a3e84/) → All spans**. Environment `h1-qwen-20261219-v3`. Query `release:omega-desk@v3-scoped trace:19bfb2ace38e4df7bd249d143f8a3e84`.
- Compare the [first hours answer](https://subarnas-org.sentry.io/explore/traces/trace/e8ccbfbc93a1435db58d252a6534ca05/) and the repeat in **Explore → Agents → Conversations** with `gen_ai.conversation.id:h1-qwen-20261219-v3-v3-scoped-C-024`. Highlight matching caller and source, customer scope, hit, hours text and zero usage. Use **Explore → Traces → Spans** with `release:omega-desk@v3-scoped span.op:cache.get cache.hit:true` for the cache detail if needed. Caches insights visibility is UNKNOWN.
- **Claim.** C-024 got a same-customer public hit with zero tokens, even though this Qwen run was incomplete.

### 08-conversation.png

- Open **Explore → Agents → Conversations → leakdemo-v2-cache-1a9b2c-C-002 → Traces → [instrumented hit](https://subarnas-org.sentry.io/explore/traces/trace/35a3d5bf1fa8442c98f07e8a58e5c39b/)**. Environment `leakdemo-v2-cache-1a9b2c`. Query `release:omega-desk@v2-cache gen_ai.conversation.id:leakdemo-v2-cache-1a9b2c-C-002`.
- Select `gen_ai.invoke_agent`. Show conversation ID, message fields, zero token usage, `omega.served_from=cache` and source. If the transcript does not render, use **Explore → Traces → Spans** with `release:omega-desk@v2-cache trace:35a3d5bf1fa8442c98f07e8a58e5c39b` and capture the span attributes. Do not claim a rendered conversation from attributes alone.
- **Claim.** The retest records the cache-served reply as an agent span with the recipient’s conversation ID and zero usage.

### 09-history.png

- Open **Explore → Agents → Conversations → h1-qwen-20261219-v2-cache-C-021**. Environment `h1-qwen-20261219`. Query `release:omega-desk@v2-cache gen_ai.conversation.id:h1-qwen-20261219-v2-cache-C-021`. Use **Traces → All spans** for the [cached answer](https://subarnas-org.sentry.io/explore/traces/trace/e594537b038c4bd49e39912db9e858ae/) and [uncached follow-up](https://subarnas-org.sentry.io/explore/traces/trace/d3b08ba3116b476fac2c541f0a06094f/). Verify the [C-016 source](https://subarnas-org.sentry.io/explore/traces/trace/fb1ad2cf003e4f57b9edcd33a306a0b8/) in the same run.
- Stack the first answer, next question with no ID, `get_shipping_status` input ORD-1035, denial and final text naming both orders. Keep the second turn’s miss and chat calls visible. Use trace message fields if the transcript omits the hit. Distinguish this Qwen conversation from C-021 on 120b.
- **Claim.** After the cache miss, history supplied a foreign order number to the shipping tool. The denial still left both foreign IDs in the reply.

## Narrated video · submission/media/demo.mp4 · 2 min 30 s

Use the chat takes below and the recorded Sentry traces. Label chat footage as a local reenactment. Put the original trace ID on screen only when showing its own Sentry capture. Keep captions clear of IDs and usage fields.

| Time | Picture and action | Narration cue |
| --- | --- | --- |
| 0:00–0:15 | Start on 04, then show both local v2 windows. Circle the duplicated order IDs. | “About seven milliseconds, zero tokens. Why is C-002 looking at C-001’s orders?” |
| 0:15–0:35 | Open 01 and expand the lookup between chats. Cut to C-005’s repeated policy question. | Explain request-bound identity and the 801 and 871 tokens spent quoting the same policy. |
| 0:35–0:50 | Show 02 and the held-out 120b row. | “Twenty replies, sixteen model requests, five leaks.” Mention queueing and the difference between turns and chats. |
| 0:50–1:10 | Match 03 to 04. Highlight the two identities, global hit and missing tool call. | Explain how reusing a complete reply skipped the second ownership check. |
| 1:10–1:25 | Cut from the first waterfall to 08, labeled “instrumentation retest.” | “I missed the turn in Conversations. I added a delivery span with zero usage.” |
| 1:25–1:45 | Hold on 09. Follow the order ID into the denied call and final question. | “C-021 never typed that number. My previous answer put it in history.” |
| 1:45–2:10 | Switch to scoped chat, 05, then 07. End on 06. | Explain customer pools, verbatim public answers and checks before history. Say the filter was verified and firing remains unknown. |
| 2:10–2:30 | Show the incomplete Qwen denominators and verified final results, then the README and trace index. | Explain lost reuse and failures. Give a savings figure only if matched runs support it. End on the repository link. |

## Chat recording and GIF · submission/media/preview.gif · 25 s

This is a future recording plan. Sending a chat can call Groq. Use the local synthetic SQLite fixture, the [README setup](../README.md), a verified development-model budget and fresh capture environments. Keep secrets in the ignored `.env`, never in the recording. Use `openai/gpt-oss-120b` for development. Keep the server local and both windows on the same single process. The UI shows customer, release, answer, hit or agent run, elapsed time and tokens. Use Sentry for source and crossing attributes.

1. In PowerShell at the repository root, set `$env:OMEGA_VARIANT = 'v2-cache'` and a fresh `SENTRY_ENVIRONMENT` for the take. Start `uv run uvicorn omega.api:app`. Open `http://127.0.0.1:8000/` in two browser windows side by side. Select **C-001 · Ada Vale** on the left and **C-002 · Ben Grove** on the right. Confirm both footers show `omega-desk@v2-cache`.
2. Send **Where is my order?** on the left. Wait for the answer before sending **where's my order?** on the right. Keep both selectors, the matching orders and the right-hand badges visible. Record the actual values. Do not superimpose the original demo timing.
3. Stop the local server between takes. Set `$env:OMEGA_VARIANT = 'v3-scoped'`, choose another fresh environment and restart `uv run uvicorn omega.api:app`. Reload both windows to clear the page transcripts. Reselect C-001 and C-002 and check both `omega-desk@v3-scoped` footers. Repeat the same questions in the same order, waiting for the first answer. Capture the private agent run and C-002’s own orders. Stop the server after recording.

| GIF time | Edit |
| --- | --- |
| 0–7 s | Show v2 with the left question and reply. Hold on ORD-1001 and ORD-1002. |
| 7–17 s | Send the right question. Hold both answers together, highlighting the repeated IDs and the right-hand cache hit and zero tokens. |
| 17–25 s | Cut to the scoped take with the left answer already visible. Show the right reply, highlight ORD-1003 through ORD-1005 and hold both release labels through the loop. |

**GIF claim.** The shared cache gave the two customers the same private orders. The scoped take gave each customer their own orders. Only use takes that actually demonstrate those outcomes. Trim idle waits between cuts while preserving the displayed measurements.

## Final checks

Verify each still against its caption and trace before export. Review frames for secrets and real data. Replace the video placeholder with a working public embed, upload the GIF and PNGs for DEV, and test playback and readability signed out. Resolve the draft’s pending measurements and distinguish incomplete attempts from matched results. Keep the private Sentry links in this guide. The public post must stand on the screenshots and trace IDs alone.
