# Vic Outdoors

Three trip-planning maps behind one Camping / Snorkelling / Surfing toggle.

- **Camping** (`camp/`): Parks Victoria and Great Otway campgrounds with a 4-day forecast in 4-hour steps, plain-English regional summaries, a 7-day outlook, and live Parks Victoria site availability.
- **Snorkelling** (`snorkel/`): shore dive and snorkel sites around Melbourne, Port Phillip, Western Port and the Surf Coast, rated good, marginal or poor from wind, swell and tide for the next 4 days.
- **Surfing** (`surf/`): 42 surf breaks from Wye River to Cape Paterson, with moving swell and wind arrows (more appear as you zoom in), swell and wave height, a good / fair / poor rating and a longboard or shortboard call, for the next 4 days. Terrain map by default, with Aerial and 3D options.
- **Wildlife** (`wildlife/`): a full-screen map with Find me, place search and a Satellite option. The bottom panel has four tabs: Wildlife (top 10 species within 3 to 25 km, plus birds, mammals, reptiles and frogs, sea life (fish, sharks, whales, dolphins and seals, on the coast only), trees and plants, insects and fungi), Places (Wikipedia articles with a location nearby, shown on the map), History and Geology. Tap a species for photos, how to identify it, facts and where it has been seen. Species come from iNaturalist, places and text from Wikipedia, and search from OpenStreetMap.
- **Climbing** (`climb/`): about 24 Victorian climbing areas on a map, rated Good, Fair or Poor for climbing each of the next 4 days from the forecast (rain, heat, cold, wind, and recent rain on the rock, with a stricter rule for sandstone). Each crag has a short summary, a 4-day forecast, access notices for the Grampians and Arapiles, directions and a link to its routes on theCrag.
- **Hiking** (`hike/`): walks mapped in OpenStreetMap, listed by distance from you or any spot you tap or search, with length filters. Each walk shows its route on the map, length, total climb and a height profile, an estimated walking time, a 4-day forecast at the start and directions. A live search also lists other named walking paths within 6 km when the OpenStreetMap servers are not busy. A "By park" view lists popular walks for each park and region, and long-distance trails are split into sections between their campsites.
- **Hit list** (`hitlist/`): your own list of activities on maps of Victoria, Tasmania and NSW. Tap one to zoom to it, see its weather and how each day compares with your ideal conditions for it, and tick it off when done (saved on the device). Add activities in `hitlist/activities.js`.
- **Rivers** (`rivers/`): river gauge levels read straight from the Bureau of Meteorology and Melbourne Water, rated against the paddling levels the [Whitehorse Canoe Club](https://www.whitehorsecanoeclub.com/levels.php) uses for each river. Pins are green for good, orange for low and red for stay home, high or flood. Each river shows a 7-day chart, whether it is rising or falling, and the club's river maps. A GitHub Action (`.github/workflows/rivers.yml`) runs `tools/fetch_rivers.py` every 30 minutes to update `rivers/levels.json`.

Open `index.html` through any web server (GitHub Pages, or `serve.ps1` below). Opening the file directly from disk won't work, because browsers block the live data requests from `file://` pages.

## Data sources

- Weather, swell and tide: [Open-Meteo](https://open-meteo.com/) (free, no key).
- Campsites and live availability: [Parks Victoria bookings](https://bookings.parks.vic.gov.au/book). This is the booking site's own data feed, not a published service, so it may change without notice.
- Great Otway drive-in campgrounds: [Great Ocean Road Coast and Parks Authority](https://www.greatoceanroadauthority.vic.gov.au/).
- Dive sites and ideal conditions: [Scuba Doctor dive site map](https://www.scubadoctor.com.au/melbourne-dive-sites-map.htm).
- Climbing areas: locations, styles and route counts from [theCrag](https://www.thecrag.com/en/climbing/australia/victoria) (CC BY-NC-SA). theCrag's data feed is closed to non-commercial apps, so the list in `climb/crags.js` is kept by hand and each crag links to its theCrag page.
- Walks: [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL), downloaded through the Overpass API into `hike/walks.json` by `tools/build_walks.py`. Heights along walks: Open-Meteo elevation.
- Basemaps: Esri World Topo Map with World Hillshade, and Esri World Imagery. 3D terrain: AWS Terrain Tiles (Mapzen).

- Fire danger ratings and Total Fire Bans: [CFA](https://www.cfa.vic.gov.au/warnings-restrictions/total-fire-bans-and-ratings) (Bureau of Meteorology forecast). A GitHub Action (`.github/workflows/fire-danger.yml`) runs `tools/update-fire.ps1` every 30 minutes and saves `fire.json`, because browsers cannot read the CFA feed directly. GitHub pauses scheduled jobs after 60 days without commits; the job's own commits normally keep it running, but if ratings stop updating, re-enable it under Actions.

Forecasts and ratings are a guide only. Check official warnings at the [BoM](https://www.bom.gov.au/vic/) and [CFA](https://www.cfa.vic.gov.au/warnings-restrictions), and check conditions on arrival.

## Files

| File | What it is |
|---|---|
| `index.html` | Toggle page that holds both apps |
| `camp/index.html` | Camping app (all code and campsite data in one file) |
| `snorkel/index.html` | Snorkelling app |
| `snorkel/sites.js` | Dive sites, shore direction, exposure and webcams |
| `snorkel/guide.js` | Ideal-conditions notes per site |
| `surf/index.html` | Surfing app (3D map, MapLibre GL with AWS terrain tiles) |
| `wildlife/index.html` | Wildlife app (species lists, details, history, geology) |
| `wildlife/regions.js` | Region areas and geology summaries for 16 Victorian regions |
| `wildlife/history.js` | History of each region, from First Peoples to today |
| `locate-leaflet.js` | "Locate me" button shared by the camping and snorkelling maps |
| `serve.ps1` | Local preview server for Windows |
| `fire.json`, `tools/update-fire.ps1` | Fire danger ratings for the fire button on each map, and the script that refreshes them |
| `climb/index.html`, `climb/crags.js` | Climbing app and its list of crags |
| `hike/index.html`, `hike/walks.json`, `hike/parks.js` | Hiking app, its walks from OpenStreetMap and the popular walks by park |
| `rivers/index.html`, `rivers/gauges.json`, `rivers/maps.js`, `rivers/levels.json` | Rivers app, gauges with their paddling levels, club river maps, and the latest readings |
| `tools/fetch_rivers.py`, `.github/workflows/rivers.yml` | Reads the gauges every 30 minutes |
| `hitlist/index.html`, `hitlist/activities.js`, `hitlist/weather.js`, `hitlist/conditions.js` | Hit list app, your list of activities, the weather for each, and the ratings against your ideal conditions |
| `tide.js` | Next high or low tide, shared by the snorkelling and surfing tabs |
| `fire-control.js` | Fire danger button on every map: the rating for the fire district in the middle of the map |
| `ui/sheet.css`, `ui/sheet.js` | Full-screen map and bottom panel shared by Climbing and Hiking |
| `tools/build_walks.py` | Rebuilds `hike/walks.json` from an Overpass download (instructions at the top of the file) |
| `fire-districts.geojson` | Victoria's 9 fire districts for the fire button, simplified from the Bureau of Meteorology's fire weather district boundaries (IDM00007) |
| `manifest.webmanifest`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Home-screen app name and icons (iPhone: Share → Add to Home Screen) |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## Preview locally (Windows)

```
powershell -NoProfile -ExecutionPolicy Bypass -File serve.ps1
```

Then open http://localhost:8790/.

## Publish on GitHub Pages

1. Create a repository and upload everything in this folder (including `.nojekyll`).
2. Settings → Pages → Deploy from a branch → `main` / root → Save.
3. Settings → Collaborators → invite anyone who should be able to edit.
