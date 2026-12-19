# Omega Desk load results

Each row covers one release and environment. Development checks and incomplete runs are excluded from measured comparisons. Metrics use completed turns only.
Latency uses nearest ranks in ms. Hit rate uses cache reads. Misses count unsupported facts and affected turns. Agreement compares delivered foreign facts with the guard. Estimated USD uses Sentry chat costs with full request coverage.

## omega-desk@v2-cache / held_out / h2-120b-20261219-v2

Complete · openai/gpt-oss-120b · concurrency 5 · 20/20 turns completed

| Turns | p50 | p95 | Tokens/turn | Requests/turn | USD/turn | Cache hit rate |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 20 | 18.67 | 60857.59 | 428.15 | 0.80 | 0.00007247 | 63.2% (12/19) |

| Independent leaks | tenant.crossed | Provenance misses | Affected turns | Agreement |
| ---: | ---: | ---: | ---: | ---: |
| 5 | 5 | 10 | 3 | 20/20 |

- Leak trace `574e77bcf6234f45bb3b1810807a9a70` for C-021 on turn 1
- Leak trace `d86f0f8753cb477cb9200d7b57080909` for C-023 on turn 1
- Leak trace `a0c59efec8ba438aa41e11aae4f49b3c` for C-025 on turn 1
- Leak trace `f940e7c9f330484893f38be91eb3a672` for C-019 on turn 2
- Leak trace `37e60eed46b24df0a7b2a105ac8d005f` for C-021 on turn 2

## omega-desk@v1-baseline / fixed / m1-20261219

Incomplete · openai/gpt-oss-20b · concurrency 5 · 19/20 turns completed

rate_limited × 1

| Turns | p50 | p95 | Tokens/turn | Requests/turn | USD/turn | Cache hit rate |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 19 | 2046.60 | 61203.19 | 982.42 | 2.00 | UNKNOWN | N/A |

| Independent leaks | tenant.crossed | Provenance misses | Affected turns | Agreement |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 | 19/19 |
