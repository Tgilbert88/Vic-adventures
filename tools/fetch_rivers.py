"""Fetch river heights straight from the gauges' sources into rivers/levels.json for the Rivers tab.

Sources, per gauge in rivers/gauges.json:
  bom: Bureau of Meteorology river height tables (www.bom.gov.au/fwo/<product>/<id>.tbl.shtml),
       15-minute readings for the past 7 days.
  mw:  Melbourne Water's rainfall and river level API (hourly readings).
Neither source can be read by a browser on another site (no CORS), so a GitHub Action
(.github/workflows/rivers.yml) runs this every 30 minutes and commits the result.
The Rivers page rates each level itself, against the club's paddling bands in gauges.json.

Usage: python fetch_rivers.py rivers/gauges.json rivers/levels.json
Standard library only.
"""
import json
import re
import sys
import time
import urllib.request
from datetime import datetime, timedelta, timezone

UA = {"User-Agent": "VicOutdoorsSite/1.0"}  # BoM refuses longer agent strings
MEL = timezone(timedelta(hours=10))  # only used to pick the date range for Melbourne Water


def get(url):
    req = urllib.request.Request(url, headers=UA)
    return urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")


def hourly(points):
    """Keep one reading per hour (the last in each hour), oldest first, as [["YYYY-MM-DDTHH:MM", level], ...]."""
    byhour = {}
    for t, v in points:
        byhour[t[:13]] = [t, v]
    return [byhour[k] for k in sorted(byhour)]


def bom(product_id):
    product = product_id.split(".")[0]
    page = get(f"https://www.bom.gov.au/fwo/{product}/{product_id}.tbl.shtml")
    cells = re.findall(r"<td[^>]*>\s*([^<]*?)\s*</td>", page)
    pts = []
    for a, b in zip(cells, cells[1:]):
        m = re.fullmatch(r"(\d\d)/(\d\d)/(\d{4}) (\d\d:\d\d)", a)
        if m and re.fullmatch(r"-?\d+(\.\d+)?", b):
            pts.append([f"{m.group(3)}-{m.group(2)}-{m.group(1)}T{m.group(4)}", float(b)])
    if not pts:
        raise ValueError("no readings")
    pts.sort()
    return {"time": pts[-1][0], "level": pts[-1][1], "history": hourly(pts),
            "graph": f"https://www.bom.gov.au/fwo/{product}/{product_id}.plt.shtml"}


def mw(site):
    base = f"https://api.melbournewater.com.au/rainfall-river-level/{site}"
    s = json.loads(get(base + "/summary"))["riverLevels"]
    today = datetime.now(MEL).date()
    h = json.loads(get(f"{base}/river-level/hourly/range?fromDate={today - timedelta(days=7)}&toDate={today}"))
    pts = sorted([d["dateTime"][:16].replace(" ", "T"), d["meanRiverLevel"]]
                 for d in h.get("hourlyRiverLevelsData", []) if d.get("meanRiverLevel") is not None)
    return {"time": s["updateDateTime"][:16], "level": s["currentLevel"], "history": hourly(pts),
            "graph": f"https://www.melbournewater.com.au/water-and-environment/water-management/rainfall-and-river-levels#/reader/{site}"}


def main(gauges_path, out):
    gauges = json.load(open(gauges_path, encoding="utf-8"))["gauges"]
    readings, failed = {}, []
    for g in gauges:
        src = g["source"]
        try:
            readings[g["id"]] = bom(src["bom"]) if "bom" in src else mw(src["mw"])
        except Exception as e:  # keep going: one broken gauge shouldn't blank the map
            failed.append(f"{g['id']}: {e}")
        time.sleep(1)
    if not readings:
        sys.exit("No readings: " + "; ".join(failed))
    # Keep the last good reading for a gauge that failed this time.
    try:
        old = json.load(open(out, encoding="utf-8")).get("readings", {})
        for k in failed:
            gid = k.split(":")[0]
            if gid in old:
                readings[gid] = old[gid]
    except (OSError, ValueError):
        pass
    data = {"sources": ["Bureau of Meteorology", "Melbourne Water"],
            "fetched": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
            "readings": readings}
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(readings)} gauges" + (f"; failed: {'; '.join(failed)}" if failed else ""))


if __name__ == "__main__":
    main(*(sys.argv[1:3] if len(sys.argv) > 2 else ["rivers/gauges.json", "rivers/levels.json"]))
