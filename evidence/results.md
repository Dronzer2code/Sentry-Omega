# Omega Desk load results

Each row covers one release and environment. Development checks and incomplete runs are excluded from measured comparisons. Metrics use completed turns only.
Latency uses nearest ranks in ms. Hit rate uses cache reads. Misses count unsupported facts and affected turns. Agreement compares delivered foreign facts with the guard. Estimated USD uses Sentry chat costs with full request coverage.

## omega-desk@v1-baseline / fixed / m1-20261219

Incomplete · openai/gpt-oss-20b · concurrency 5 · 19/20 turns completed

rate_limited × 1

| Turns | p50 | p95 | Tokens/turn | Requests/turn | USD/turn | Cache hit rate |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 19 | 2046.60 | 61203.19 | 982.42 | 2.00 | UNKNOWN | N/A |

| Independent leaks | tenant.crossed | Provenance misses | Affected turns | Agreement |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 | 19/19 |
