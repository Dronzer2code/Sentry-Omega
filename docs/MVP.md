# omega-desk minimum delivery

## Purpose

Prioritize the [PRD.md](PRD.md) acceptance checks within the [CONTEXT.md](CONTEXT.md) contest window. [TRD.md](TRD.md) owns implementation names.

## MUST

- Build the instrumented backend with all five support tools, 20 synthetic customers and request-bound identity.
- Run `v1-baseline`, `v2-cache` and `v3-scoped` with a paced, budgeted multi-customer driver. Preserve comparable fixed and held-out evidence.
- Trace agent, model, tool and cache activity. Detect foreign answers independently of cache metadata. Enforce provenance in `v3-scoped` and test the Sentry alert on `tenant.crossed`. Record any monitor blocker explicitly.
- Deliver the comparison, a trace walkthrough, sanitized evidence, repository instructions, narrated demo, GIF and template-based DEV submission.

## SHOULD

- Include a public hit control and a private miss side by side in the walkthrough.
- Explain an incorrect initial assumption and quantify remaining overhead.

## OPTIONAL

Only if core evidence is complete by 2026-12-23, MAY add one static chat page with linked browser traces and Session Replay. Drop it first if evidence or publication is at risk.

## Out of scope

MUST NOT use real customer data, expose the unsafe release publicly, reproduce third-party vulnerabilities, add releases or substitute a retry investigation for the isolation experiment. Production deployment, a full storefront and a general-purpose cache service are excluded.
