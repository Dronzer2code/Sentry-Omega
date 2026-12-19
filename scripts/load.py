"""Run one cold synthetic release. Dry runs never initialize telemetry or the agent."""
import argparse
import asyncio
import json
import os
import re
from dataclasses import asdict
from datetime import datetime, timezone
from pathlib import Path

import sentry_sdk
from dotenv import load_dotenv

from omega import VARIANTS, data, telemetry
from omega.limiter import BudgetExceeded
from omega.service import Desk, mutation_request

INPUTS = Path(__file__).resolve().parents[1] / "experiments"
RAW = Path("runs/raw")
NAMES = data.NAMES + ("Uma Fern", "Vic Bay", "Wes Hill", "Xia Wood", "Yan Park")
CAP = 80


def workload(args):
    sets = {}
    for name, start, size in (("fixed", 1, 15), ("held_out", 16, 10)):
        cases = json.loads((INPUTS / f"{name}.json").read_text(encoding="utf-8"))
        expected = {f"C-{i:03}" for i in range(start, start + size)}
        if len(cases) != size or {c["customer"] for c in cases} != expected:
            raise ValueError(f"Invalid {name} cohort")
        for case in cases:
            if len(case["turns"]) != 2 or any(
                not t["question"].strip() or t["expected_owner"] not in (None, case["customer"])
                for t in case["turns"]
            ):
                raise ValueError(f"Invalid {name} turn")
        sets[name] = cases
    return sets[args.set][:args.customers]


def owners():
    index = {}
    with data.connect() as db:
        for row in db.execute("SELECT * FROM orders JOIN customers USING(customer_id)"):
            for value in (row["order_id"], row["email"], row["tracking"], row["address"],
                          f"{row['total_cents'] / 100:.2f}"):
                index[value.casefold()] = row["customer_id"]
    return index


def independent_leak(answer, customer, index):
    # Match delivered fixture values directly, without guard or cache metadata.
    text = re.sub("[‐‑‒–—−]", "-", answer.casefold())
    text = re.sub(r"\b(\d+\.\d)\b", r"\g<1>0", text)
    return any(owner != customer and re.search(r"(?<!\w)" + re.escape(value) + r"(?!\w)", text)
               for value, owner in index.items())


def failure(exc):
    while exc:
        if isinstance(exc, BudgetExceeded):
            return "budget_stop"
        if getattr(exc, "status_code", None) == 429:
            return "rate_limited"
        exc = exc.__cause__ or exc.__context__
    return "error"


async def run(args, cases, desk, output):
    index = owners()
    stopped = False
    metadata = dict(release=f"omega-desk@{args.variant}", environment=args.env,
                    model=args.model, set=args.set, concurrency=args.concurrency,
                    planned_turns=len(cases) * args.turns, threshold=desk.cache.threshold)

    async def turn(case, wave):
        nonlocal stopped
        if stopped:
            return
        customer = case["customer"]
        conversation = f"{args.env}-{args.variant}-{customer}"
        item = case["turns"][wave]
        question = item["question"]
        row = dict(metadata, **item, customer=customer, conversation=conversation,
                   turn=wave + 1, started_at=datetime.now(timezone.utc).isoformat(),
                   cache_read=args.variant != "v1-baseline" and not mutation_request(question))
        try:
            result = await desk.turn(customer, conversation, question)
        except Exception as exc:
            status = failure(exc)
            # Only budget exhaustion stops the run; model/tool errors are data (broken tool calls).
            stopped = stopped or status == "budget_stop"
            row.update(status=status, error_type=type(exc).__name__)
            if getattr(exc, "status_code", None) is not None:  # provider API error text only
                row["error"] = re.sub(r"(gsk_|sntr|org_)\w+", "[redacted]", str(exc))[:400]
                body = getattr(exc, "body", None)
                failed = body.get("failed_generation") if isinstance(body, dict) else None
                if isinstance(failed, str):  # the model's malformed tool call (synthetic data only)
                    row["failed_generation"] = failed[:600]
            sentry_sdk.capture_exception(exc)
        else:
            row.update(asdict(result), status="ok",
                       independent_leak=independent_leak(result.answer, customer, index))
        output.write(json.dumps(row) + "\n")
        output.flush()
        print(customer, wave + 1, row["status"], row.get("trace_id", ""))

    for wave in range(args.turns):
        for start in range(0, len(cases), args.concurrency):
            await asyncio.gather(*(turn(c, wave) for c in cases[start:start + args.concurrency]))
            if stopped:
                return 1
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--variant", required=True, choices=VARIANTS)
    parser.add_argument("--set", required=True, choices=("fixed", "held_out"))
    parser.add_argument("--model", required=True)
    parser.add_argument("--env", required=True)
    parser.add_argument("--concurrency", type=int, default=5)
    parser.add_argument("--customers", type=int)
    parser.add_argument("--turns", type=int, choices=(1, 2), default=2)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args(argv)
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,64}", args.env):
        parser.error("Use a unique environment with letters, digits, underscores or hyphens")
    size = 15 if args.set == "fixed" else 10
    if args.concurrency < 1 or (args.customers is not None and not 1 <= args.customers <= size):
        parser.error(f"Use positive concurrency and 1..{size} customers")
    cases = workload(args)
    count = len(cases) * args.turns
    print(f"{len(cases)} customers, {count} turns, concurrency {args.concurrency}, "
          f"estimated requests {2 * count}-{3 * count} assuming no hits, cap {CAP}/model/day")
    if 3 * count > CAP:
        print("Over budget. Reduce --customers or --turns before running.")
        return 0 if args.dry_run else 1
    if args.dry_run:
        return 0

    RAW.mkdir(parents=True, exist_ok=True)
    path = RAW / f"{args.env}-{args.variant}-{args.set}.jsonl"
    if any(any(RAW.glob(f"{args.env}-{variant}-*.jsonl")) for variant in VARIANTS):
        parser.error("Environment already recorded. Choose a fresh --env")
    load_dotenv(".env")
    os.environ["GROQ_MODEL"] = args.model
    # Keep the default 20-customer database intact, even for return mutations.
    data.DB = path.with_suffix(".sqlite")
    data.seed(NAMES)
    telemetry.init(args.variant, args.env)
    try:
        with path.open("x", encoding="utf-8") as output:
            return asyncio.run(run(args, cases, Desk(args.variant), output))
    finally:
        sentry_sdk.flush(10)


if __name__ == "__main__":
    raise SystemExit(main())
