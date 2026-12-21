#!/usr/bin/env python3
"""Printful order forwarding — create + confirm an order automatically.

Requires the user's Printful API key in env PRINFUL_API_KEY (or --key).
Reads an order JSON and posts it to Printful Orders API:
    POST https://api.printful.com/orders            (create, draft)
    POST https://api.printful.com/orders/{id}/confirm  (submit to production)

Order JSON shape:
{
  "recipient": {"name":"...","address1":"...","city":"...","zip":"...","country_code":"DE","email":"..."},
  "items": [{"variant_id": 4011, "quantity": 1}]
}
variant_id comes from Printful's /products/{id} (needs the SAME key), so the
store should store variant_id per size. Until then, pass them explicitly.

Safety: --dry-run prints the payload and does NOT hit the API.
"""
import argparse, json, os, sys, urllib.request

API = "https://api.printful.com"

def post(path, key, payload, dry=False):
    if dry:
        print(f"[DRY-RUN] POST {API}{path}\n{json.dumps(payload, indent=2)}")
        return {"dry_run": True}
    req = urllib.request.Request(API + path,
        data=json.dumps(payload).encode(),
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json",
                 "User-Agent": "vibefinds/1.0"})
    with urllib.request.urlopen(req, timeout=45) as r:
        return json.load(r)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--order", required=True, help="order JSON path")
    ap.add_argument("--key", default=os.environ.get("PRINFUL_API_KEY") or os.environ.get("PRINTFUL_API_KEY"))
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--no-confirm", action="store_true")
    a = ap.parse_args()

    order = json.load(open(a.order, encoding="utf-8"))
    payload = {
        "recipient": order["recipient"],
        "items": order["items"],
        "retail_costs": order.get("retail_costs", {}),
    }
    if not a.key and not a.dry_run:
        print("ERROR: no Printful API key (env PRINTFUL_API_KEY).", file=sys.stderr); sys.exit(2)

    created = post("/orders", a.key, payload, a.dry_run)
    print(json.dumps({"step": "create", "result": created}, indent=2)[:600])
    if a.dry_run or a.no_confirm:
        return
    oid = (created.get("result") or {}).get("id")
    if oid:
        conf = post(f"/orders/{oid}/confirm", a.key, {}, False)
        print(json.dumps({"step": "confirm", "order_id": oid, "status": (conf.get("result") or {}).get("status")}, indent=2))

if __name__ == "__main__":
    main()
