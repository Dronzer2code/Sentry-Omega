# Omega Desk load results

Each row covers one release and environment. Development checks and incomplete runs are excluded from measured comparisons. Metrics use completed turns only.
Latency uses nearest ranks in ms. Hit rate uses cache reads. Misses count unsupported facts and affected turns. Agreement compares delivered foreign facts with the guard. Estimated USD uses Sentry chat costs with full request coverage.

## omega-desk@v2-cache / fixed / dev-load

Complete development check · openai/gpt-oss-120b · concurrency 1 · 2/2 turns completed

| Turns | p50 | p95 | Tokens/turn | Requests/turn | USD/turn | Cache hit rate |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 6.35 | 1831.44 | 923.50 | 1.50 | 0.00013618 | 50.0% (1/2) |

| Independent leaks | tenant.crossed | Provenance misses | Affected turns | Agreement |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 0 | 0 | 2/2 |

- Leak trace `2ca54978e0824ae1b785c6c9c48be937` for C-002 on turn 1
