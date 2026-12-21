"""Copy the river levels table from Whitehorse Canoe Club into rivers/levels.json for the Rivers tab.

The club's page can't be read by a browser on another site (no CORS), so a GitHub Action
(.github/workflows/rivers.yml) runs this every 30 minutes and commits the result.

Usage: python fetch_rivers.py rivers/levels.json
Standard library only.
"""
import html
import json
import re
import sys
import urllib.request


URL = "https://www.whitehorsecanoeclub.com/levels.php"
BANDS = ["stay home", "low", "good", "high", "flood"]


def text(cell):
    return html.unescape(re.sub(r"<[^>]+>", "", cell)).replace("\n", " ").strip()


def main(out):
    req = urllib.request.Request(URL, headers={"User-Agent": "VicOutdoorsSite/1.0 (river levels map)"})
    page = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")
    m = re.search(r"Last updated:\s*([0-9:\- ]+)", page)
    rivers = []
    for row in re.findall(r"<tr>(.*?)</tr>", page, re.S):
        cells = re.findall(r"<td([^>]*)>(.*?)</td>", row, re.S)
        if len(cells) < 8:
            continue
        name, updated, level = (text(c[1]) for c in cells[:3])
        bands = cells[3:8]
        band = next((i for i, c in enumerate(bands) if "highlight" in c[0]), None)
        link = re.search(r'href="([^"]+)"', row)
        try:
            lvl = float(level)
        except ValueError:
            lvl = None
        rivers.append({
            "name": re.sub(r"\s+", " ", name),
            "updated": updated,
            "level": lvl,
            "bands": [text(c[1]) for c in bands],
            "rating": BANDS[band] if band is not None else None,
            "graph": link.group(1) if link else None,
        })
    if not rivers:
        sys.exit("No rivers found: the page layout may have changed")
    data = {
        "source": URL,
        "source_updated": m.group(1).strip() if m else None,
        "rivers": rivers,
    }
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(f"{len(rivers)} rivers, source updated {data['source_updated']}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "rivers/levels.json")
