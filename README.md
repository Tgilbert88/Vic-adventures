# Vic Outdoors

Three trip-planning maps behind one Camping / Snorkelling / Surfing toggle.

- **Camping** (`camp/`): Parks Victoria and Great Otway campgrounds with a 4-day forecast in 4-hour steps, plain-English regional summaries, a 7-day outlook, and live Parks Victoria site availability.
- **Snorkelling** (`snorkel/`): shore dive and snorkel sites around Melbourne, Port Phillip, Western Port and the Surf Coast, rated good, marginal or poor from wind, swell and tide for the next 4 days.
- **Surfing** (`surf/`): 42 surf breaks from Wye River to Cape Paterson, with moving swell and wind arrows (more appear as you zoom in), swell and wave height, a good / fair / poor rating and a longboard or shortboard call, for the next 4 days. Terrain map by default, with Aerial and 3D options.
- **Wildlife** (`wildlife/`): a full-screen map with Find me, place search and a Satellite option. The bottom panel has four tabs: Wildlife (top 10 species within 3 to 25 km, plus birds, mammals, reptiles and frogs, sea life (fish, sharks, whales, dolphins and seals, on the coast only), trees and plants, insects and fungi), Places (Wikipedia articles with a location nearby, shown on the map), History and Geology. Tap a species for photos, how to identify it, facts and where it has been seen. Species come from iNaturalist, places and text from Wikipedia, and search from OpenStreetMap.

Open `index.html` through any web server (GitHub Pages, or `serve.ps1` below). Opening the file directly from disk won't work, because browsers block the live data requests from `file://` pages.

## Data sources

- Weather, swell and tide: [Open-Meteo](https://open-meteo.com/) (free, no key).
- Campsites and live availability: [Parks Victoria bookings](https://bookings.parks.vic.gov.au/book). This is the booking site's own data feed, not a published service, so it may change without notice.
- Great Otway drive-in campgrounds: [Great Ocean Road Coast and Parks Authority](https://www.greatoceanroadauthority.vic.gov.au/).
- Dive sites and ideal conditions: [Scuba Doctor dive site map](https://www.scubadoctor.com.au/melbourne-dive-sites-map.htm).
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
| `fire.json`, `tools/update-fire.ps1` | Fire danger ratings for the Fire danger button, and the script that refreshes them |
| `fire-districts.geojson` | Victoria's 9 fire districts for the fire map, simplified from the Bureau of Meteorology's fire weather district boundaries (IDM00007) |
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
