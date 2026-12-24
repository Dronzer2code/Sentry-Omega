---
title: "7 ms, 0 Tokens, Wrong Customer: How Sentry Caught My AI Agent Leaking Orders Through Its Cache"
published: true
description: "A semantic cache made my support agent 46% cheaper, and it leaked one customer's orders to another on 15% of turns. Here's how Sentry Agent Tracing found it."
cover_image: https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/cover-v3.gif
tags: sentrychallenge, devchallenge, ai, python
---

*This is a submission for the [Sentry Agent Tracing Challenge](https://dev.to/challenges/sentry-2026-12-02)*

**▶ Watch: [7 ms, 0 Tokens, Wrong Customer: How Sentry Caught My AI Agent Leaking Orders Through Its Cache](https://youtu.be/wKC6A65ILXU)**

{% embed https://www.youtube.com/watch?v=wKC6A65ILXU %}


## What I Built

Customer C-002 asked “where's my order?” My agent answered in about **7 ms**, used **0 tokens** and listed ORD-1001 and ORD-1002. Both belonged to C-001. In Sentry, trace `19b891f0cdbe4af28cd10e3430a8a95c` showed a `cache.get` hit from C-001 and `tenant.crossed=true`. I expanded the whole trace. There was no model call to inspect and no tool call to debug.

I picked this experiment after reading about semantic cache isolation failures in [LiteLLM, CVE-2026-89032](https://www.vulncheck.com/advisories/berriai-litellm-rc-1-tenant-isolation-bypass-via-semantic-cache-layer) and [Spring AI, CVE-2026-59308](https://spring.io/security/cve-2026-59308). Other layers can mix up users too. [Cloudflare’s GLM-5.3 incident (rebuilt here)](https://dev.to/frankchu/cloudflares-glm-53-leaked-other-users-prompts-through-its-kv-cache-i-rebuilt-the-bug-in-30-2j3g) involved stale KV cache data. [ChatGPT’s March 20, 2023 outage](https://openai.com/index/march-20-chatgpt-outage/) involved a Redis client returning another user’s data. [Gu et al. at ICML 2025](https://arxiv.org/abs/2502.07776) found shared prompt caches through timing differences. My experiment reuses the entire finished answer.

I built Omega Desk, a support agent for a fictional store called Omega Outfitters. Every customer, email, order and payment amount is synthetic. I wanted to see what I could learn by changing who asked a question while keeping the question almost exactly the same.

In `omega-desk@v1-baseline`, I gave the agent tools to list orders, check shipping, start a return, quote the return policy and look up store hours. The private tools take the customer’s identity from the request context. The model can supply an order number for a shipping lookup, but the database query also has to match the caller.

I could see a good reason to cache replies. C-005 asked “What is your return policy?” twice. The agent spent 801 tokens on the first answer and 871 on the second. I got the same sentence back, word for word.

So I built `omega-desk@v2-cache` with a deliberately shared pool of answers. A local FastEmbed model turns the question into a vector. I reuse the closest match if its cosine similarity is at least 0.90. Asking about my own orders twice would hide the mistake. I needed someone else to ask next.

## Demo

{% embed https://www.youtube.com/watch?v=wKC6A65ILXU %}

![Two local chats showing the order mix-up and the scoped rerun](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/demo-chats.png)

*Top, `v2-cache`: after C-001’s real agent run, C-002 gets C-001’s ORD-1002 from the cache in 6 ms with 0 tokens. Bottom, `v3-scoped`: both customers get a real agent run and only their own orders.*

Watch the word “my.” On the left, C-001 asks “Where is my order?” On the right, C-002 asks “where's my order?” I wait for the first answer to finish so there’s a populated cache to search. Compare the order numbers in the two windows.

## Code

I put the [source and setup instructions](https://github.com/Dronzer2code/Sentry-Omega#readme), [fixed questions](https://github.com/Dronzer2code/Sentry-Omega/blob/main/experiments/fixed.json) and [held-out questions](https://github.com/Dronzer2code/Sentry-Omega/blob/main/experiments/held_out.json) in Sentry-Omega. The [findings](https://github.com/Dronzer2code/Sentry-Omega/blob/main/evidence/findings.md) pair each discovery with its evidence. I’ve included a trace index below so you can follow the examples without access to my Sentry organization.

To follow a reply through the code, start with `Desk.turn` in `src/omega/service.py`. It builds the messages, looks for an answer, checks the candidate and appends the delivered reply to history. Both the local FastAPI chat and the load driver call that logic. I kept the unsafe release local.

I used the OpenAI Agents SDK with Groq’s OpenAI-compatible endpoint and open-weight models. The [load driver](https://github.com/Dronzer2code/Sentry-Omega/blob/main/scripts/load.py) starts each run with a fresh SQLite fixture and empty histories and cache. It runs groups of five customers, finishes the first round of questions, then starts the follow-ups. Each customer keeps the same conversation ID across rounds. A request to start a return bypasses the cache.

With local run files in `runs/raw/`, I can recalculate the tables without making a model call.

```sh
uv run python scripts/score.py --offline
```

That command regenerates `evidence/results.md`. The raw per-turn logs are in `runs/raw/` in the repo. The driver checks delivered text against fixture ownership before saving each result, so the scorer can compare that judgment with the guard’s decision.

## How I Traced My Agent with Sentry

I enabled `OpenAIAgentsIntegration` in the Sentry Python SDK and disabled the OpenAI tracing exporter. I used the backend project `leak-agent-backend`, a separate environment per run and the full release name on every trace. I sampled every turn in the experiment.

The load driver starts an `omega.turn` span. In FastAPI I use the existing server span. Inside a fresh isolation scope I call `sentry_sdk.set_user` with the synthetic customer ID and `sentry_sdk.ai.set_conversation_id` with the conversation ID. I set both before the cache lookup. Otherwise a hit could return before I recorded who asked.

On a baseline trace I open `gen_ai.invoke_agent`, expand the `gen_ai.chat` calls and inspect the intervening `gen_ai.execute_tool`. For an order lookup I compare the tool output with the final assistant message. Then I add the input and output tokens from each chat. Reasoning tokens are already included in usage.

I added `cache.get` and `cache.put` spans. A read tells me whether I got a hit, which pool I searched and, on a hit, who supplied the answer. I also put `omega.cache.source_customer_id` on the enclosing turn so I can compare it with `omega.customer_id` without opening every child.

**Privacy.** I enabled prompt and reply capture specifically for this synthetic test. My `data_collection` settings include `"gen_ai": {"inputs": True, "outputs": True}`, an empty request-header allowlist, `"http_bodies": []` and `"stack_frame_variables": False`. I kept credentials in the ignored `.env`. The optional browser replay can show the transcript, so I kept real customer data out of the chat entirely.

## What the Traces Showed

### How the agent performs

The most tempting result came from the held-out questions on `openai/gpt-oss-120b`. All 20 turns completed. I used 16 model requests and 8,563 tokens in total. The median turn took 18.67 ms. The cache returned 12 answers from 19 reads. The remaining turn started a return and skipped the cache.

Then I checked who owned the answers. **Five of those 20 replies contained another customer’s private information.** All five were hits. C-021 alone received orders from C-017 on the first turn and from C-018 on the second.

I ran five customers at a time. “Completed” counts replies against planned turns. I calculated the other metrics on completed turns only and excluded incomplete runs from savings calculations.

| Set and model | Release | Completed | Turn p50 / p95 (ms) | Tokens / turn | Requests / turn |
| --- | --- | ---: | ---: | ---: | ---: |
| Fixed · openai/gpt-oss-20b | v1-baseline · m1 | 19/20 | 2,046.60 / 61,203.19 | 982.42 | 2.00 |
| Fixed · openai/gpt-oss-20b | v2-cache | 20/20 | 15.03 / 3,791.81 | 363.95 | 0.70 |
| Fixed · openai/gpt-oss-20b | v3-scoped | 19/20 | 4,737.59 / 61,314.46 | 845.84 | 1.84 |
| Held-out · openai/gpt-oss-120b | v2-cache | 20/20 | 18.67 / 60,857.59 | 428.15 | 0.80 |
| Held-out · openai/gpt-oss-120b | v3-scoped | 20/20 | 2,125.61 / 61,464.42 | 925.15 | 1.95 |
| Held-out · qwen/qwen3.8-27b | v2-cache | 17/20 | 21.25 / 61,089.73 | 638.76 | 0.82 |
| Held-out · qwen/qwen3.8-27b | v3-scoped | 11/20 | 58,464.78 / 62,694.69 | 1,477.00 | 1.91 |

| Run | Hits / reads | Leaked turns | Flagged turns | Unsupported facts / affected turns |
| --- | ---: | ---: | ---: | ---: |
| Fixed 20b · v1-baseline · m1 | N/A | 0 | 0 | 0 / 0 |
| Fixed 20b · v2-cache | 12/19 (63.2%) | 3 | 3 | 5 / 3 |
| Fixed 20b · v3-scoped | 1/18 (5.6%) | 0 | 0 | 0 / 0 |
| Held-out 120b · v2-cache | 12/19 (63.2%) | 5 | 5 | 10 / 3 |
| Held-out 120b · v3-scoped | 1/19 (5.3%) | 0 | 0 | 0 / 0 |
| Held-out Qwen · v2-cache | 10/16 (62.5%) | 4 | 4 | 12 / 5 |
| Held-out Qwen · v3-scoped | 1/11 (9.1%) | 0 | 0 | 0 / 0 |

The fixed baseline in `m1-20261219` lost a turn to a rate limit. An earlier attempt, `load-c5-20261219`, completed only 9 of 24 planned turns and recorded an error. I kept those attempts separate. Qwen’s shared run had two rate limits and a function-call error. Its scoped run had nine errors. Zero observed leaks in 11 replies leaves nine unanswered questions.

**Latency.** I ranked completed turns by elapsed time and took the nearest-rank percentiles. Turn latency includes free-tier queueing inside my limiter. A 429 revealed a limit of 10 requests per minute on my account. A minute-long turn can include waiting for permission to send the next request. For model latency I take the Groq HTTP span inside each chat and subtract the time my limiter queued it (`omega.groq.queue_ms`). Runs from before I gave that wait its own span are marked ~, with spans over 30 s left out. Model-call p50 / p95 on the fixed 20b set: v1-baseline ~548 / ~1,035 ms, v2-cache 674 / 1,679 ms, v3-scoped 491 / 3,531 ms. On held-out 120b: v2-cache ~507 / ~1,660 ms, v3-scoped 496 / 828 ms. The model was never the slow part. The minute-long p95 turns were waiting in my queue. A cache hit has no chat duration.

**Cost.** A confirmed hit with no model requests adds zero model cost. I saw automatic pricing for the baseline model in [preflight](https://github.com/Dronzer2code/Sentry-Omega/blob/main/evidence/preflight.md). To estimate the equivalent cost on a free tier, I sum Sentry’s `gen_ai.cost.total_tokens` across every chat and divide by completed turns. My scorer pulls that sum from Sentry’s API. Here is the cost per completed turn, with spend on failed turns included. On the fixed 20b set, v1-baseline cost $0.000115, v2-cache $0.000062 and v3-scoped $0.000136. On held-out 120b, v2-cache cost $0.000072 and v3-scoped $0.000171.

### What went wrong

I went back to the opening pair. In C-001’s trace, `lookup_orders` returned ORD-1001 and ORD-1002. I cached the answer. In C-002’s trace the source was still C-001. Could a stricter similarity threshold help? In a separate check called `dev-load`, both customers typed exactly “Where is my order?” and I reproduced the leak.

The private tool had checked permission for C-001. C-002 never reached it. In this release my provenance guard could flag the mismatch, but I’d left it in observation mode. The reply went out anyway.

**What I got wrong about tracing.** I thought setting the conversation ID on the request would let me read every reply in Conversations. The leaked turn was missing. I could open its trace by ID and see `omega.turn`, `cache.get` and `omega.provenance`. The AI views had no `gen_ai.*` span for that turn. My instrumentation had made the failure disappear from the view I’d use to investigate a complaint.

I added `cached_agent_span` in `telemetry.py`. Here’s the part of its attribute map that describes what the customer saw.

```python
"gen_ai.conversation.id": conversation_id,
"gen_ai.input.messages": json.dumps([{"role": "user", "content": question}]),
"gen_ai.output.messages": json.dumps([{"role": "assistant", "content": answer}]),
"gen_ai.usage.input_tokens": 0,
"gen_ai.usage.output_tokens": 0,
"gen_ai.usage.total_tokens": 0,
"omega.served_from": "cache",
"omega.cache.source_customer_id": source_customer_id,
```

On a fresh run I verified a `gen_ai.invoke_agent` span with conversation ID `leakdemo-v2-cache-1a9b2c-C-002`. That span records delivery. I still get no chat or tool span on a hit. Counting agent spans as model requests would now overstate the work.

**The next turn surprised me more.** On the held-out Qwen run, C-021 asked “Can you locate my purchase?” A hit from C-016 returned ORD-1034, ORD-1035 and `shopper16@example.com`. My service saved that reply in C-021’s conversation.

Then C-021 asked “Is my parcel on its way yet?” There’s no order number in that question. This time the cache missed. I spent two requests and 1,674 tokens. The model picked ORD-1035 from history and called `get_shipping_status`. The tool refused. Here’s how the answer ended.

> Could you double-check the order number, or should we try your other order, **ORD-1034**?

The refusal kept shipping details private. The answer still repeated both foreign IDs. I could have deleted the cache entry between the two questions and the model would still have received the first reply in its input. I had a second copy to worry about.

### How I fixed it

In `omega-desk@v3-scoped` I moved the customer decision outside the embedding. Here’s the namespace choice in `cache.py` that separates the two cache designs.

```python
self.scope = "customer" if variant == "v3-scoped" else "global"
```

```python
def _namespace(self, caller):
    return caller if self.scope == "customer" else "global"
```

I select the pool before comparing vectors. No similarity score can move a question from C-002’s pool into C-001’s. Adding the customer ID to the text would leave the decision up to the embedding model.

Next I restricted what goes into the pool. I require evidence from public tools only. The answer must match a public result verbatim after trimming. Otherwise an agent that just looked up store hours could add a sentence about an order from history. I check eligibility again on a hit.

Finally I check provenance before appending anything to history. For each order ID, email and amount I can extract, I ask whether I have supporting tool evidence for this caller. I also check for a foreign private source and compare facts against other customers’ fixture records. These are the decision lines in `service.py`.

```python
unsafe = verdict.missing or verdict.tenant_crossed
if variant == "v3-scoped" and hit and (
    unsafe or not hit.public_only() or hit.source_customer_id != customer_id
):
    self.cache.discard(customer_id, hit)
    hit = None
    continue
```

That loop gives the agent a chance to fetch fresh evidence. If a fresh answer still fails, I substitute a fallback. Only then do I append the assistant message. I preserve the original flags on the turn, even if the replacement is safe.

I configured the Sentry monitor **Omega Desk tenant crossing** across backend environments with this filter.

```text
tags[tenant.crossed,boolean]:true
```

The condition is `count(span.duration) > 0` over five minutes. In `dev-load` the filter picked out only the leaking turn. I verified the enabled configuration, and the monitor list shows it opened a Critical issue during the runs. Multiple spans can flag the same turn, so I count delivered leaks separately.

The scoped development rerun gave C-002 ORD-1003, ORD-1004 and ORD-1005. On Qwen, C-024 still got a hit for repeating the store-hours question. C-016 asked for those same hours and spent 1,430 tokens on a separate answer. That’s the trade-off I chose when I separated even public answers by customer. The scoped run also had more errors, so I can’t compare those averages directly. On the matched fixed 20b runs, v2-cache cut tokens per turn from 982 to 364, a 63% drop. v3-scoped kept 137 of those 618 saved tokens per turn, about 22%. In dollars the scoped run cost slightly more per completed turn than the baseline ($0.000136 against $0.000115). At 20 turns I wouldn’t read much into that gap, but it isn’t a saving either. Most of what the shared cache “saved” came from answering one customer with another customer’s data.

## Traces and Screenshots

I use the following IDs to join the screenshots to individual turns. The first leak, the instrumentation retest and the monitor check are separate runs.

| What to inspect | Customer | Sentry trace ID |
| --- | --- | --- |
| Fixed baseline lookup | C-001 | `2f2a10955bee4951a4b94ebde45ace98` |
| Return policy, first ask | C-005 | `ebbb1c3ca0684adabefca9f71cf24074` |
| Return policy, repeat | C-005 | `134837fe25c943fabefb048cf5c4d7c7` |
| Original answer | C-001 | `fd31a7eb24da46d78f611e1194c92e50` |
| Original 7 ms hit | C-002 | `19b891f0cdbe4af28cd10e3430a8a95c` |
| Instrumented hit | C-002 | `35a3d5bf1fa8442c98f07e8a58e5c39b` |
| Scoped rerun | C-002 | `1b2a0c917e8749adbd31e6798b056f01` |
| Monitor check, hit | C-002 | `2ca54978e0824ae1b785c6c9c48be937` |
| Held-out 120b, first leak | C-021 | `574e77bcf6234f45bb3b1810807a9a70` |
| Held-out 120b, second turn | C-021 | `37e60eed46b24df0a7b2a105ac8d005f` |
| Held-out 120b, nonbreaking hyphen | C-023 | `d86f0f8753cb477cb9200d7b57080909` |
| Qwen, source | C-016 | `fb1ad2cf003e4f57b9edcd33a306a0b8` |
| Qwen, poisoned history | C-021 | `e594537b038c4bd49e39912db9e858ae` |
| Qwen, uncached follow-up | C-021 | `d3b08ba3116b476fac2c541f0a06094f` |
| Qwen, scoped public hit | C-024 | `19bfb2ace38e4df7bd249d143f8a3e84` |

![Baseline waterfall with model usage and the order tool](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/01-baseline.png)

*C-001’s baseline turn: two `gen_ai.chat` calls with the `lookup_orders` tool between them. The first chat used 352 input and 48 output tokens.*

![Omega Desk dashboard broken down by release](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/02-dashboard.png)

*My dashboard, broken down by release. Every cross-customer reply comes from `v2-cache`. The hit/miss table shows where its savings came from.*

![Sentry AI Agents overview for the measured v3 run](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/02b-agents.png)

*Sentry’s AI Agents overview for the measured `v3-scoped` run: 36 LLM calls, 16,071 tokens and 17 tool calls.*

![C-001 order lookup, answer and cache write](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/03-source.png)

*C-001’s lookup supplied ORD-1001 and ORD-1002 before the cache write.*

![C-002 turn with the full cache-hit waterfall and source attributes](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/04-hit.png)

*C-002 hit C-001’s entry in the `global` scope in 5.28 ms, with no chat or tool call.*

![Provenance span with tenant.crossed true](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/04b-crossed.png)

*The provenance check on the same turn set `tenant.crossed=true`, the attribute my monitor filters on.*

![Scoped lookup for C-002 with the authorized orders](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/05-scoped.png)

*The scoped rerun fetched C-002’s own orders, ORD-1003 through ORD-1005.*

![Tenant crossing monitor in Sentry](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/06-monitor.png)

*The Omega Desk tenant crossing monitor on `leak-agent-backend` (`count(span.duration)` filtered on `tags[tenant.crossed,boolean]:true`, above 0 is high priority). Its last issue is a Critical crossing from the runs.*

![C-024 repeating a store-hours question in the scoped release](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/07-control.png)

*C-024 reused its own public store-hours answer with zero tokens.*

![Instrumented cache delivery span linked to C-002’s conversation](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/08-conversation.png)

*The cache-served turn now shows up as a 0.01 ms `gen_ai.invoke_agent` span. It carries the reply C-002 actually saw, with C-001’s ORD-1001 and ORD-1002.*

![C-021’s cached answer with C-016’s orders](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/09a-history.png)

*C-021’s cached answer listed C-016’s ORD-1034 and ORD-1035. Sentry’s data scrubbing masked the email in the stored span.*

![Next turn’s shipping lookup on the foreign order](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/09b-history.png)

*On the next, uncached turn the model passed ORD-1035 to `get_shipping_status`. The tool refused, and the reply still repeated both foreign IDs.*

## Bonus

**Conversations**

I follow `h1-qwen-20261219-v2-cache-C-021` across the two Qwen traces. If I start with the shipping call, I see a model asking about the wrong order. Reading the preceding assistant message tells me exactly where it got the number.

**Broken tool calls**

Groq rejected the schema for `lookup_orders` with a 400. The tool takes no model-supplied arguments. I removed the empty `required` field when there are no properties. I also recorded a separate “Failed to call a function” error on C-023’s first Qwen turn. I left that turn in the failure count.

The measured scoped run lost one turn the same way. C-008 asked “Has my package shipped?” and `gpt-oss-20b` called `get_shipping_status` with `{}`. Groq validated the call on its side and returned 400: `missing properties: 'order_id'`. In trace `3a0b55d38e89400b9c999bd685e40078` that shows up as an errored `gen_ai.chat` span with no `gen_ai.execute_tool` under it. The tool never ran, so a tool-level error dashboard would show nothing. The broken call only shows up on the model span.

![Sentry issue for the rejected tool call](https://raw.githubusercontent.com/Dronzer2code/Sentry-Omega/main/submission/media/10-broken-tool.png)

*Sentry grouped the rejected call as an issue, with the 400 text, customer C-008, release `v3-scoped` and the trace link.*

**Wasted tokens**

I’d happily avoid paying twice to quote the return policy. I’d spend the tokens to look up an order again. And the 1,674 tokens on C-021’s follow-up went toward investigating an order I should never have put in the conversation.

**What I'm not claiming**

I haven’t proved isolation for arbitrary text. For example, the independent scorer normalizes the nonbreaking hyphen in `ORD‑1039`. My live order regex misses it. The foreign source still triggered the crossing flag on C-023, with zero missing facts. Agreement on these fixtures leaves that blind spot in place.

**AI disclosure** — I’m c0demafia, the solo author. I built Omega Desk with Claude Code and OpenAI Codex under my direction, including help with analysis and drafting. All reported measurements come from real runs with synthetic customers.
