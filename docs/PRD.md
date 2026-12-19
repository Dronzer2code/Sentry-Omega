# omega-desk product requirements

## Purpose

Use [CONTEXT.md](CONTEXT.md) for contest constraints. Build a synthetic support agent that lets a developer test whether faster, cheaper replies still belong to the requesting customer. A single customer cannot expose reuse across identities.

## Required behavior

- A simulated customer MUST be able to ask about their orders, shipping, returns, return policy and store hours. Private operations MUST enforce ownership in every release.
- The experimenter MUST compare the same conversations across three releases. `v1-baseline` exposes repeated work, `v2-cache` deliberately shares answers by question, and `v3-scoped` restricts reuse to public answers within one customer and checks provenance.
- A reviewer MUST be able to follow a suspect reply from conversation to trace, identify the caller and answer source, and distinguish cache reuse from a model or tool error.
- The experimenter MUST report performance and isolation together, including adverse results. Savings and failure counts are UNKNOWN until measured.

## Acceptance

1. Show repeated model work in `v1-baseline` and seek a paired `v2-cache` example where a different customer receives the first customer's private fact on a hit with zero tokens and no model or tool call. Without trace evidence the leak hypothesis remains unproven.
2. On both fixed and held-out sets, `v3-scoped` MUST return correct authorized answers, reject unauthorized actions, deliver zero foreign facts and zero unsupported tracked facts, and demonstrate public reuse. Errors or blanket refusals cannot count as successful answers.
3. Compare latency, tokens, cost and cache reuse alongside leak and provenance counts. Target retention of most token savings. Report the actual fraction and any regression.
4. Supply reproducible inputs, trace references, Sentry screenshots and an English DEV post with a demo. [MVP.md](MVP.md) defines delivery priority.

## Boundary

The unsafe release MUST run only in the controlled synthetic experiment. Results apply only to the tested workloads.
