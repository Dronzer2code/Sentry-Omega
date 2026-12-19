"""Tiny Sentry API helper: python scripts/sentry_api.py '<query>' field1 field2 ..."""
import json, sys, urllib.parse, urllib.request
env = dict(l.strip().split("=", 1) for l in open(".env", encoding="utf-8") if "=" in l and not l.startswith("#"))
TOK, ORG = env["SENTRY_AUTH_TOKEN"], env["SENTRY_ORG"]

def api(path, params=None, method="GET", body=None):
    url = f"https://sentry.io/api/0/{path}"
    if params:
        url += "?" + urllib.parse.urlencode(params, doseq=True)
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={"Authorization": f"Bearer {TOK}", "Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=60))

def spans(query, fields, period="24h", n=50, sort=None):
    p = {"dataset": "spans", "field": fields, "query": query, "statsPeriod": period, "per_page": n}
    if sort: p["sort"] = sort
    return api(f"organizations/{ORG}/events/", p).get("data", [])

if __name__ == "__main__":
    for r in spans(sys.argv[1], sys.argv[2:]):
        print(r)
