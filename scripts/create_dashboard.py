"""Create or update the Sentry dashboard "Omega Desk — cache leak by release" (idempotent by title)."""
import json
import sys
from urllib.error import HTTPError

from sentry_api import ORG, api

TITLE = "Omega Desk — cache leak by release"


def widget(title, aggregates, conditions, display="table", columns=("release",)):
    columns = list(columns)
    return {
        "title": title, "displayType": display, "widgetType": "spans", "interval": "1h",
        "queries": [{
            "name": "", "fields": columns + list(aggregates), "aggregates": list(aggregates),
            "columns": columns, "conditions": conditions, "orderby": "",
        }],
    }


WIDGETS = [
    widget("Cross-customer replies (tenant.crossed:true)", ["count()"], "span.op:omega.turn tags[tenant.crossed,boolean]:true", "bar"),
    widget("Cross-customer replies by environment", ["count()"], "span.op:omega.turn tags[tenant.crossed,boolean]:true", "table", ("release", "environment")),
    widget("Cache reads by hit/miss", ["count()"], "span.op:cache.get", "table", ("release", "tags[cache.hit,boolean]")),
    widget("Model latency (gen_ai.chat)", ["p50(span.duration)", "p95(span.duration)"], "span.op:gen_ai.chat"),
    widget("Model calls and tokens", ["count()", "sum(gen_ai.usage.input_tokens)", "sum(gen_ai.usage.output_tokens)"], "span.op:gen_ai.chat"),
    widget("Model cost (USD)", ["sum(gen_ai.cost.total_tokens)"], "span.op:gen_ai.chat", "bar"),
    widget("Groq free-tier wait (queueing, not model time)", ["count()", "sum(span.duration)", "p95(span.duration)"], "span.op:omega.ratelimit.wait"),
    widget("Turns served from cache", ["count()"], "span.op:gen_ai.invoke_agent tags[omega.served_from,string]:cache"),
]


def main():
    project = next(p for p in api(f"organizations/{ORG}/projects/") if p["slug"] == "leak-agent-backend")
    body = {"title": TITLE, "projects": [int(project["id"])], "period": "7d", "widgets": WIDGETS,
            "filters": {}, "environment": []}
    existing = [d for d in api(f"organizations/{ORG}/dashboards/") if d.get("title") == TITLE]
    try:
        if existing:
            d = api(f"organizations/{ORG}/dashboards/{existing[0]['id']}/", method="PUT", body=body)
        else:
            d = api(f"organizations/{ORG}/dashboards/", method="POST", body=body)
    except HTTPError as e:
        sys.exit(f"Sentry rejected the dashboard: {e.code} {e.read().decode()[:800]}")
    print(f"https://{ORG}.sentry.io/dashboard/{d['id']}/")


if __name__ == "__main__":
    main()
