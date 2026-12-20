"""Turn an Overpass dump of OSM hiking/foot route relations into a compact walks file for the Hiking tab.

1. Download the routes (about 8 MB):
   curl -A "VicOutdoorsSite/1.0" https://overpass-api.de/api/interpreter --data-urlencode "data=[out:json][timeout:280];relation[\"route\"~\"^(hiking|foot)$\"](-39.2,140.9,-33.98,150.0);out geom;" -o routes.json
2. python -I build_walks.py routes.json ../fire-districts.geojson ../hike/walks.json
   (QGIS includes a suitable Python: "C:\Program Files\QGIS 3.44.6\apps\Python312\python.exe")
Keeps named routes that are mostly inside Victoria, simplifies their paths and works out their lengths.
"""
import json, math, sys

src, vicfile, out = sys.argv[1:4]
data = json.load(open(src, encoding="utf-8"))

# Victoria outline from the fire districts (lon/lat rings).
rings = []
def add_geom(g):
    t = g["type"]
    if t == "Polygon":
        rings.append(g["coordinates"][0])
    elif t == "MultiPolygon":
        for p in g["coordinates"]:
            rings.append(p[0])
    elif t == "GeometryCollection":
        for x in g["geometries"]:
            add_geom(x)
for f in json.load(open(vicfile, encoding="utf-8"))["features"]:
    add_geom(f["geometry"])

def inside(lon, lat):
    hit = False
    for r in rings:
        j = len(r) - 1
        for i in range(len(r)):
            xi, yi = r[i][0], r[i][1]
            xj, yj = r[j][0], r[j][1]
            if (yi > lat) != (yj > lat) and lon < (xj - xi) * (lat - yi) / (yj - yi) + xi:
                hit = not hit
            j = i
    return hit

def dist(a, b):  # km between (lat, lon) points
    R = 6371.0
    p1, p2 = math.radians(a[0]), math.radians(b[0])
    dp, dl = p2 - p1, math.radians(b[1] - a[1])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))

def simplify(pts, tol):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (y1, x1), (y2, x2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1
        n = math.hypot(dx, dy) or 1e-12
        best, idx = 0, None
        for i in range(a + 1, b):
            y, x = pts[i]
            d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / n
            if d > best:
                best, idx = d, i
        if idx is not None and best > tol:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(pts, keep) if k]

# Join ways that meet end to end, so a route draws as a few long lines rather than hundreds of pieces.
def join(lines):
    lines = [l[:] for l in lines if len(l) > 1]
    out = []
    while lines:
        cur = lines.pop(0)
        grown = True
        while grown:
            grown = False
            for i, l in enumerate(lines):
                if l[0] == cur[-1]: cur += l[1:]
                elif l[-1] == cur[-1]: cur += l[::-1][1:]
                elif l[-1] == cur[0]: cur = l + cur[1:]
                elif l[0] == cur[0]: cur = l[::-1] + cur[1:]
                else: continue
                lines.pop(i); grown = True; break
        out.append(cur)
    return out

KEEP = ["network", "distance", "description", "from", "to", "roundtrip", "operator", "website", "wikipedia", "ascent", "descent", "symbol", "note"]
walks = []
for el in data["elements"]:
    if el.get("type") != "relation":
        continue
    tags = el.get("tags", {})
    name = tags.get("name") or tags.get("ref")
    if not name:
        continue
    lines = []
    for m in el.get("members", []):
        if m.get("type") == "way" and m.get("geometry") and m.get("role", "") in ("", "main", "route", "forward", "backward", "alternative", "approach", "excursion"):
            lines.append([(round(p["lat"], 6), round(p["lon"], 6)) for p in m["geometry"]])
    if not lines:
        continue
    pts = [p for l in lines for p in l]
    sample = pts[:: max(1, len(pts) // 60)]
    share = sum(inside(lon, lat) for lat, lon in sample) / len(sample)
    if share < 0.5:
        continue
    km = sum(dist(l[i], l[i + 1]) for l in lines for i in range(len(l) - 1))
    if km < 0.2:
        continue
    joined = join(lines)
    simp = [[[round(y, 5), round(x, 5)] for y, x in simplify(l, 0.00025)] for l in joined]
    simp = [l for l in simp if len(l) > 1]
    lats = [p[0] for l in simp for p in l]; lons = [p[1] for l in simp for p in l]
    first = max(joined, key=len)[0]
    w = {"id": el["id"], "name": name, "km": round(km, 1),
         "start": [round(first[0], 5), round(first[1], 5)],
         "bbox": [round(min(lats), 4), round(min(lons), 4), round(max(lats), 4), round(max(lons), 4)],
         "lines": simp}
    w.update({k: tags[k] for k in KEEP if k in tags})
    walks.append(w)

walks.sort(key=lambda w: w["name"])
json.dump({"source": "OpenStreetMap contributors (ODbL), via Overpass API",
           "fetched": data.get("osm3s", {}).get("timestamp_osm_base", ""),
           "walks": walks}, open(out, "w", encoding="utf-8"), separators=(",", ":"), ensure_ascii=False)
print(len(walks), "walks;", sum(len(p) for w in walks for p in w["lines"]), "points")
