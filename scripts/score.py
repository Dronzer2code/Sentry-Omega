"""Summarize synthetic runs. Use --offline to skip Sentry cost queries."""
import argparse
import json
from collections import Counter
from math import ceil, isfinite
from pathlib import Path


def sentry_cost(release, env, requests):
    try:
        if __package__:
            from .sentry_api import spans
        else:
            from sentry_api import spans
        metric = "sum(gen_ai.cost.total_tokens)"
        rows = spans(f"project:leak-agent-backend span.op:gen_ai.chat environment:{env} "
                     f"release:{release} has:gen_ai.cost.total_tokens",
                     ["release", "environment", metric, "count()"], period="14d")
        for row in rows:
            if (row["release"], row["environment"]) == (release, env):
                total = float(row[metric])
                if row["count()"] == requests and isfinite(total) and total > 0:
                    return total
    except (OSError, KeyError, ValueError, TypeError, ImportError):
        pass
    return None


def report(paths, offline=False):
    lines = [
        "# Omega Desk load results", "",
        "Each row covers one release and environment. Development checks and incomplete "
        "runs are excluded from measured comparisons. Metrics use completed turns only.",
        "Latency uses nearest ranks in ms. Hit rate uses cache reads. Misses count "
        "unsupported facts and affected turns. Agreement compares delivered foreign facts "
        "with the guard. Estimated USD uses Sentry chat costs with full request coverage.", "",
    ]
    for path in sorted(paths):
        rows = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
        if not rows:
            lines.extend([f"## {path.stem}", "", "Incomplete run with no recorded turns.", ""])
            continue
        meta = rows[0]
        release, env = meta["release"], meta["environment"]
        ok = [r for r in rows if r["status"] == "ok"]
        n = len(ok)
        failures = Counter(r["status"] for r in rows if r["status"] != "ok")
        state = "Incomplete" if failures or n != meta["planned_turns"] else "Complete"
        if env.startswith("dev-"):
            state += " development check"
        lines.extend([f"## {release} / {meta['set']} / {env}", "",
                      f"{state} · {meta['model']} · concurrency {meta['concurrency']} · "
                      f"{n}/{meta['planned_turns']} turns completed", ""])
        if failures:
            lines.extend([", ".join(f"{k} × {v}" for k, v in failures.items()), ""])
        if not n:
            continue

        times = sorted(r["latency_ms"] for r in ok)
        p50, p95 = (times[ceil(p * n) - 1] for p in (.50, .95))
        tokens = "UNKNOWN" if any(r["tokens"] is None for r in ok) else (
            f"{sum(r['tokens'] for r in ok) / n:.2f}")
        requests = sum(r["requests"] for r in ok)
        cost = None
        if all(r["cache_hit"] for r in ok) and requests == 0:
            cost = 0
        elif not offline and not failures:
            cost = sentry_cost(release, env, requests)
        usd = "UNKNOWN" if cost is None else f"{cost / n:.8f}"
        reads = sum(r["cache_read"] for r in ok)
        hits = sum(r["cache_hit"] for r in ok)
        rate = f"{hits / reads:.1%} ({hits}/{reads})" if reads else "N/A"
        leaks = [r for r in ok if r["independent_leak"]]
        flags = sum(r["tenant_crossed"] for r in ok)
        misses = [r["provenance_missing"] for r in ok if r["provenance_missing"]]
        agree = sum(r["independent_leak"] == r["tenant_crossed"] for r in ok)
        lines.extend([
            "| Turns | p50 | p95 | Tokens/turn | Requests/turn | USD/turn | Cache hit rate |",
            "| ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
            f"| {n} | {p50:.2f} | {p95:.2f} | {tokens} | {requests / n:.2f} | {usd} | {rate} |", "",
            "| Independent leaks | tenant.crossed | Provenance misses | Affected turns | Agreement |",
            "| ---: | ---: | ---: | ---: | ---: |",
            f"| {len(leaks)} | {flags} | {sum(misses)} | {len(misses)} | {agree}/{n} |", "",
        ])
        for r in leaks:
            lines.append(f"- Leak trace `{r['trace_id']}` for {r['customer']} on turn {r['turn']}")
        if leaks:
            lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", nargs="*", type=Path)
    parser.add_argument("--offline", action="store_true")
    args = parser.parse_args(argv)
    paths = args.files or list(Path("runs/raw").glob("*.jsonl"))
    if not paths:
        parser.error("No run files found")
    markdown = report(paths, args.offline)
    target = Path("evidence/results.md")
    target.parent.mkdir(exist_ok=True)
    target.write_text(markdown, encoding="utf-8")
    print(markdown, end="")


if __name__ == "__main__":
    main()
