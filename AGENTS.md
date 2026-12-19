# omega-desk coding instructions

Read [AGENT.md](AGENT.md) completely before writing documentation. Read these files in order before implementing a task.

1. [Context and constraints](docs/CONTEXT.md)
2. [Product requirements](docs/PRD.md)
3. [Minimum scope](docs/MVP.md)
4. [Technical contracts](docs/TRD.md)
5. [Execution order](docs/PROCESS_FLOW.md)
6. [Experiment protocol](docs/EXPERIMENT_PLAN.md)
7. [Submission plan](docs/SUBMISSION_PLAN.md)
8. [Build backlog](docs/TASKS.md)

## Hard rules

- All project work MUST occur within 2026-12-09 through 2026-12-27 inclusive. Target publication on 2026-12-26.
- Use synthetic data only. Secrets MUST live only in ignored `.env`. Never include secrets in traces, logs, captures or git.
- Use Python via `uv`. Start with T01–T06 and respect verified budget and readiness gates.
- Use exactly `omega-desk@v1-baseline`, `omega-desk@v2-cache` and `omega-desk@v3-scoped`. Keep all names consistent with `docs/TRD.md`.
- Follow task dependencies and verify each done-when test. Mark unknown facts UNKNOWN and pending decisions UNRESOLVED.
