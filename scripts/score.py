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


def _spans():
    if __package__:
        from .sentry_api import spans
    else:
        from sentry_api import spans
    return spans


def sentry_model(release, env):
    """Sentry-side cost and model latency for one run.

    Model latency = Groq http.client span duration minus `omega.groq.queue_ms` (free-tier wait, F9).
    Runs recorded before the wait was split out have no queue_ms: spans over 30 s are treated as
    queued and excluded, and the result is marked approximate.
    """
    try:
        spans = _spans()
        base = f"project:leak-agent-backend environment:{env} release:{release}"
        cost_rows = spans(f"{base} span.op:gen_ai.chat", ["sum(gen_ai.cost.total_tokens)", "count()"], period="14d")
        cost = float(cost_rows[0]["sum(gen_ai.cost.total_tokens)"] or 0) if cost_rows else None
        rows = spans(f"{base} span.op:http.client span.description:*groq*",
                     ["span.duration", "tags[omega.groq.queue_ms,number]"], period="14d", n=100)
        exact = rows and all(r.get("tags[omega.groq.queue_ms,number]") is not None for r in rows)
        model = sorted(
            r["span.duration"] - (r.get("tags[omega.groq.queue_ms,number]") or 0)
            for r in rows if exact or r["span.duration"] < 30000)
        if not model:
            return cost, None, None, exact
        pick = lambda q: model[ceil(q * len(model)) - 1]
        return cost, pick(.50), pick(.95), exact
    except (OSError, KeyError, ValueError, TypeError, ImportError, IndexError):
        return None, None, None, False


def report(paths, offline=False):
    lines = [
        "# Omega Desk load results", "",
        "Each row covers one release and environment. Development checks and incomplete "
        "runs are excluded from measured comparisons. Metrics use completed turns only.",
        "Latency uses nearest ranks in ms. Hit rate uses cache reads. Misses count "
        "unsupported facts and affected turns. Agreement compares delivered foreign facts "
        "with the guard. Estimated USD uses Sentry chat costs with full request coverage.",
        "USD/completed turn divides all Sentry chat cost of the run by completed turns (failed "
        "turns' spend included). Model p50/p95 excludes free-tier queueing (see findings F9); "
        "'~' marks runs recorded before the wait span existed (spans over 30 s excluded).", "",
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
        run_cost = m50 = m95 = None
        exact = False
        if not offline:
            run_cost, m50, m95, exact = sentry_model(release, env)
        mark = "" if exact else "~"
        model_lat = "UNKNOWN" if m50 is None else f"{mark}{m50:.0f} / {mark}{m95:.0f}"
        per_done = "UNKNOWN" if run_cost is None else f"{run_cost / n:.8f}"
        flags = sum(r["tenant_crossed"] for r in ok)
        misses = [r["provenance_missing"] for r in ok if r["provenance_missing"]]
        agree = sum(r["independent_leak"] == r["tenant_crossed"] for r in ok)
        lines.extend([
            "| Turns | Turn p50 (incl. queue) | Turn p95 (incl. queue) | Tokens/turn | Requests/turn | USD/turn | Cache hit rate |",
            "| ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
            f"| {n} | {p50:.2f} | {p95:.2f} | {tokens} | {requests / n:.2f} | {usd} | {rate} |", "",
            "| Model p50 / p95 ms | USD/completed turn | Leak rate |",
            "| ---: | ---: | ---: |",
            f"| {model_lat} | {per_done} | {len(leaks) / n:.1%} ({len(leaks)}/{n}) |", "",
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
