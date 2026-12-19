# Omega Desk load results

Each row covers one release and environment. Development checks and incomplete runs are excluded from measured comparisons. Metrics use completed turns only.
Latency uses nearest ranks in ms. Hit rate uses cache reads. Misses count unsupported facts and affected turns. Agreement compares delivered foreign facts with the guard. Estimated USD uses Sentry chat costs with full request coverage.

## omega-desk@v2-cache / held_out / h1-qwen-20261219

Incomplete · qwen/qwen3.8-27b · concurrency 5 · 17/20 turns completed

rate_limited × 2, error × 1

| Turns | p50 | p95 | Tokens/turn | Requests/turn | USD/turn | Cache hit rate |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 17 | 21.25 | 61089.73 | 638.76 | 0.82 | UNKNOWN | 62.5% (10/16) |

| Independent leaks | tenant.crossed | Provenance misses | Affected turns | Agreement |
| ---: | ---: | ---: | ---: | ---: |
| 4 | 4 | 12 | 5 | 17/17 |

- Leak trace `e594537b038c4bd49e39912db9e858ae` for C-021 on turn 1
- Leak trace `c42c920072c740c3a6c505fd3dd20d3b` for C-025 on turn 1
- Leak trace `17bc176424a34df7a3b9ac160495f9b6` for C-019 on turn 2
- Leak trace `d3b08ba3116b476fac2c541f0a06094f` for C-021 on turn 2
