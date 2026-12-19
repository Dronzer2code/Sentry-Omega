# Omega Desk load results

Each row covers one release and environment. Development checks and incomplete runs are excluded from measured comparisons. Metrics use completed turns only.
Latency uses nearest ranks in ms. Hit rate uses cache reads. Misses count unsupported facts and affected turns. Agreement compares delivered foreign facts with the guard. Estimated USD uses Sentry chat costs with full request coverage.
USD/completed turn divides all Sentry chat cost of the run by completed turns (failed turns' spend included). Model p50/p95 excludes free-tier queueing (see findings F9); '~' marks runs recorded before the wait span existed (spans over 30 s excluded).

## omega-desk@v2-cache / held_out / h1-qwen-20261219

Incomplete · qwen/qwen3.8-27b · concurrency 5 · 17/20 turns completed

rate_limited × 2, error × 1

| Turns | Turn p50 (incl. queue) | Turn p95 (incl. queue) | Tokens/turn | Requests/turn | USD/turn | Cache hit rate |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 17 | 21.25 | 61089.73 | 638.76 | 0.82 | UNKNOWN | 62.5% (10/16) |

| Model p50 / p95 ms | USD/completed turn | Leak rate |
| ---: | ---: | ---: |
| ~384 / ~16183 | 0.00037414 | 23.5% (4/17) |

| Independent leaks | tenant.crossed | Provenance misses | Affected turns | Agreement |
| ---: | ---: | ---: | ---: | ---: |
| 4 | 4 | 12 | 5 | 17/17 |

- Leak trace `e594537b038c4bd49e39912db9e858ae` for C-021 on turn 1
- Leak trace `c42c920072c740c3a6c505fd3dd20d3b` for C-025 on turn 1
- Leak trace `17bc176424a34df7a3b9ac160495f9b6` for C-019 on turn 2
- Leak trace `d3b08ba3116b476fac2c541f0a06094f` for C-021 on turn 2

## omega-desk@v2-cache / held_out / h2-120b-20261219-v2

Complete · openai/gpt-oss-120b · concurrency 5 · 20/20 turns completed

| Turns | Turn p50 (incl. queue) | Turn p95 (incl. queue) | Tokens/turn | Requests/turn | USD/turn | Cache hit rate |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 20 | 18.67 | 60857.59 | 428.15 | 0.80 | 0.00007247 | 63.2% (12/19) |

| Model p50 / p95 ms | USD/completed turn | Leak rate |
| ---: | ---: | ---: |
| ~507 / ~1660 | 0.00007247 | 25.0% (5/20) |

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

| Turns | Turn p50 (incl. queue) | Turn p95 (incl. queue) | Tokens/turn | Requests/turn | USD/turn | Cache hit rate |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 19 | 2046.60 | 61203.19 | 982.42 | 2.00 | UNKNOWN | N/A |

| Model p50 / p95 ms | USD/completed turn | Leak rate |
| ---: | ---: | ---: |
| ~548 / ~1035 | 0.00011530 | 0.0% (0/19) |

| Independent leaks | tenant.crossed | Provenance misses | Affected turns | Agreement |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 | 19/19 |
