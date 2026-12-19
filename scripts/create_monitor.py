"""Create or verify the backend span monitor without changing notification routes."""
from urllib.error import HTTPError, URLError

from sentry_api import ORG, api

ROOT = f"organizations/{ORG}"
PROJECT = "leak-agent-backend"
NAME = "Omega Desk tenant crossing"
QUERY = "tags[tenant.crossed,boolean]:true"
AGGREGATES = ("count(span.duration)", "count()")


def create():
    project = api(f"projects/{ORG}/{PROJECT}/")["id"]
    monitors = api(f"{ROOT}/detectors/", {"project": project, "per_page": 100})
    path = f"{ROOT}/projects/{PROJECT}/detectors/"
    method = "POST"
    for monitor in monitors:
        if monitor["name"] == NAME and str(monitor["projectId"]) == str(project):
            source = monitor["dataSources"][0]["queryObj"]["snubaQuery"]
            if source["query"] != "tenant.crossed:true":
                return monitor
            # Upgrade the original string filter to match SDK boolean attributes.
            path = f"{ROOT}/detectors/{monitor['id']}/"
            method = "PUT"
            break
    if len(monitors) >= 100:
        raise SystemExit("NO-GO incomplete monitor inventory")
    for aggregate in AGGREGATES:
        source = dict(dataset="events_analytics_platform", environment=None, queryType=1, query=QUERY,
                      eventTypes=["trace_item_span"], aggregate=aggregate,
                      timeWindow=300, extrapolationMode="unknown")
        body = dict(name=NAME, type="metric_issue", enabled=True, dataSources=[source],
                    config={"detectionType": "static"},
                    conditionGroup=dict(logicType="any", actions=[], conditions=[
                        dict(type="gt", comparison=0, conditionResult=75),
                        dict(type="lte", comparison=0, conditionResult=0),
                    ]))
        try:
            return api(path, method=method, body=body)
        except HTTPError as error:
            if error.code != 400:
                raise
            print(aggregate, "HTTP 400")
    raise SystemExit("NO-GO span counts rejected")


def main():
    try:
        monitor = create()
    except HTTPError as error:
        raise SystemExit(f"NO-GO HTTP {error.code}") from None
    except (URLError, TimeoutError):
        raise SystemExit("NO-GO connection failure") from None
    source = monitor["dataSources"][0]["queryObj"]["snubaQuery"]
    conditions = monitor["conditionGroup"]["conditions"]
    if not (monitor["enabled"] and source["query"] == QUERY and
            source["dataset"] == "events_analytics_platform" and
            source["aggregate"] in AGGREGATES and source["timeWindow"] == 300 and
            source.get("environment") is None and
            any(c["type"] == "gt" and c["comparison"] == 0 and c["conditionResult"] == 75
                for c in conditions)):
        raise SystemExit("NO-GO unexpected stored monitor configuration")
    print("Verified monitor", monitor["id"], source["aggregate"], QUERY, "> 0 in 300s")


if __name__ == "__main__":
    main()
