// Geology summaries (history is in history.js) for Victoria's main landscape regions.
// A location is matched to the region with the nearest anchor point. Summaries are deliberately general:
// Traditional Owner groups are named as listed by the Victorian Aboriginal Heritage Council's Registered
// Aboriginal Parties, and boundaries between groups are not exact.
// "forces" tags say what shaped the land: volcanic, tectonic, sea level, ice age, erosion, sediment, fossils, granite, caves.
const REGIONS = [
  {
    id: "surfcoast", name: "Surf Coast",
    anchors: [[-38.33,144.32],[-38.37,144.28],[-38.41,144.19],[-38.46,144.10]],
    geology: [
      "The cliffs are layers of marl, limestone and sandstone laid down on a warm, shallow sea floor roughly 30 to 15 million years ago, when the Torquay Basin was under water.",
      "Fossil shark teeth, whale bones and shells weather out of the cliffs at Jan Juc and Bells. Brown coal from the same basin was mined at Anglesea until 2015.",
      "The reef platforms that make Bells and Winkipop work were cut by waves after the sea rose to its present level about 7,000 years ago, at the end of the last ice age.",
    ],
    forces: ["sediment", "fossils", "sea level", "erosion"],
  },
  {
    id: "otways", name: "Otways & Great Ocean Road",
    anchors: [[-38.54,143.98],[-38.64,143.89],[-38.70,143.75],[-38.75,143.60],[-38.55,143.55]],
    geology: [
      "The Otway Ranges are sandstone and mudstone laid down about 120 to 100 million years ago in a rift valley that formed as Australia began to tear away from Antarctica.",
      "Ash and sand from volcanoes along that rift washed into the valley; dinosaur and early mammal fossils have been found in these rocks at Dinosaur Cove near Cape Otway.",
      "The ranges were pushed up in the last few million years, and rivers and the sea have carved the steep coast and gullies since.",
    ],
    forces: ["tectonic", "sediment", "fossils", "erosion"],
  },
  {
    id: "shipwreck", name: "Shipwreck Coast",
    anchors: [[-38.66,143.10],[-38.60,142.90],[-38.40,142.50],[-38.38,142.25]],
    geology: [
      "The cliffs are Port Campbell Limestone, built from shells and skeletons on a sea floor roughly 20 to 10 million years ago.",
      "After the land rose, the Southern Ocean began eating into the soft limestone, carving arches, gorges and stacks such as the Twelve Apostles and Loch Ard Gorge.",
      "Erosion is still fast here: part of London Bridge collapsed in 1990, and stacks keep falling.",
    ],
    forces: ["sediment", "erosion", "sea level"],
  },
  {
    id: "volcanicplains", name: "Western Volcanic Plains",
    anchors: [[-37.90,142.00],[-38.20,142.60],[-37.80,143.30],[-38.05,141.70],[-37.65,143.80],[-37.75,142.50]],
    geology: [
      "One of the world's largest volcanic plains: more than 400 volcanoes have erupted here over the last 4.5 million years.",
      "Some are young. Budj Bim (Mt Eccles) erupted about 37,000 years ago and Tower Hill about 35,000 years ago, and Aboriginal people were living here when they did.",
      "Lava flows made the stony rises and lava caves, and explosions left crater lakes (maars). Scientists consider the area dormant, not extinct.",
    ],
    forces: ["volcanic"],
  },
  {
    id: "grampians", name: "Grampians (Gariwerd) & Wimmera",
    anchors: [[-37.20,142.50],[-37.00,142.35],[-36.70,141.60],[-36.60,142.00],[-36.90,141.80]],
    geology: [
      "The ranges are sandstone laid down by rivers and shallow seas about 400 million years ago.",
      "Earth movements tilted the layers, so each range has a gentle western slope and a steep eastern cliff (cuestas), which erosion has sharpened into the peaks and gorges seen today.",
      "Mt Arapiles is a separate block of the same hard sandstone. The Little Desert's sandy rises are old beach ridges and dunes from a sea that once covered the Murray Basin.",
    ],
    forces: ["sediment", "tectonic", "erosion"],
  },
  {
    id: "bellarine", name: "Geelong & Bellarine",
    anchors: [[-38.15,144.36],[-38.27,144.55],[-38.25,144.66],[-38.00,144.40],[-38.29,144.45]],
    geology: [
      "West of Geelong are basalt plains from the Newer Volcanics; the You Yangs to the north are granite about 365 million years old.",
      "The Bellarine Peninsula is mostly younger sand and limestone. Point Lonsdale's cliffs are old sand dunes turned to rock.",
      "During the last ice age the sea was about 120 m lower and Port Phillip was dry land. The sea flooded in through The Rip roughly 10,000 to 8,000 years ago.",
    ],
    forces: ["sea level", "volcanic", "sediment"],
  },
  {
    id: "melbourne", name: "Melbourne & Port Phillip",
    anchors: [[-37.81,144.96],[-37.90,145.00],[-38.00,145.08],[-37.85,144.75],[-37.70,145.05],[-37.75,144.85]],
    geology: [
      "East of the Yarra the hills are folded mudstone and sandstone about 420 million years old. West of the Maribyrnong is flat basalt from Newer Volcanics lava flows of the last few million years.",
      "Port Phillip was a dry river plain during the last ice age, when sea level was about 120 m lower, and flooded about 10,000 to 8,000 years ago.",
      "The Selwyn Fault runs under the bay's south-east side and is still slightly active, with small earthquakes recorded.",
    ],
    forces: ["sea level", "volcanic", "tectonic"],
  },
  {
    id: "mornington", name: "Mornington Peninsula",
    anchors: [[-38.38,144.85],[-38.45,144.95],[-38.25,145.05],[-38.48,145.00],[-38.33,144.72],[-38.35,145.15]],
    geology: [
      "Arthurs Seat and Mt Martha are granite about 370 million years old, lifted along the Selwyn Fault, which still moves slightly today.",
      "Basalt lava from the Older Volcanics, tens of millions of years old, forms the dark cliffs and rock platforms at Cape Schanck and Flinders.",
      "The ocean back beaches have cliffs of dune limestone, sand blown up when sea level was lower and later cemented into rock.",
    ],
    forces: ["tectonic", "granite", "volcanic", "sea level"],
  },
  {
    id: "westernport", name: "Western Port, Phillip Island & Bass Coast",
    anchors: [[-38.48,145.24],[-38.52,145.35],[-38.37,145.22],[-38.56,145.47],[-38.67,145.62],[-38.62,145.80]],
    geology: [
      "Much of Phillip Island is basalt from the Older Volcanics, tens of millions of years old; the Nobbies and Pyramid Rock are eroded lava. Cape Woolamai is granite about 370 million years old.",
      "Western Port sits in a block of land that dropped between faults, then flooded as the sea rose at the end of the last ice age.",
      "Along the Bass Coast to Inverloch, sandstone about 120 million years old holds dinosaur and early mammal fossils, for example at Flat Rocks.",
    ],
    forces: ["volcanic", "granite", "tectonic", "fossils", "sea level"],
  },
  {
    id: "prom", name: "Wilsons Promontory",
    anchors: [[-39.03,146.32],[-38.90,146.30],[-38.80,146.12],[-39.10,146.40]],
    geology: [
      "The mountains and boulder-strewn headlands are granite, formed from magma deep underground about 370 to 400 million years ago and exposed by erosion.",
      "In the ice ages the Prom was a hilltop on the Bassian land bridge joining Victoria to Tasmania. Rising seas drowned the bridge between about 14,000 and 8,000 years ago.",
      "The low, sandy Yanakie Isthmus ties the granite back to the mainland.",
    ],
    forces: ["granite", "sea level", "ice age"],
  },
  {
    id: "gippslandlakes", name: "Gippsland Lakes & Ninety Mile Beach",
    anchors: [[-37.90,147.60],[-38.20,147.20],[-37.85,147.95],[-38.45,146.80],[-38.20,146.50]],
    geology: [
      "The Ninety Mile Beach is a long sand barrier pushed up by waves as the sea settled at its present level about 6,000 years ago. The Gippsland Lakes are lagoons trapped behind it.",
      "The Latrobe Valley holds some of the world's thickest brown coal seams, from swamp forests about 40 to 15 million years ago.",
      "Offshore, the same Gippsland Basin holds Bass Strait's oil and gas fields.",
    ],
    forces: ["sea level", "sediment"],
  },
  {
    id: "eastgippsland", name: "East Gippsland & Croajingolong",
    anchors: [[-37.60,148.60],[-37.80,149.30],[-37.48,148.15],[-37.55,149.70],[-37.70,148.90]],
    geology: [
      "The Buchan Caves were dissolved out of limestone about 400 million years old by slightly acidic groundwater, leaving stalactites and stalagmites.",
      "The coast is mostly old folded sediments and granites; the Snowy River carries sand from the high country down to the sea.",
      "Rising seas after the last ice age drowned river valleys to form inlets such as Mallacoota and Sydenham.",
    ],
    forces: ["caves", "tectonic", "granite", "sea level"],
  },
  {
    id: "highcountry", name: "High Country",
    anchors: [[-36.90,147.30],[-36.72,146.80],[-37.15,146.45],[-36.85,147.15],[-37.10,147.60],[-36.55,147.05]],
    geology: [
      "The core of the ranges is sea-floor sediment about 480 to 440 million years old, crumpled and heated, then intruded by granite. Mt Buffalo is a granite plateau about 380 million years old.",
      "Lava flows tens of millions of years old cap parts of the Bogong High Plains. The whole Great Dividing Range has been slowly lifted and worn down since.",
      "In the ice ages the tops were colder but not glaciated. Freezing and thawing broke rock into tors and boulder fields.",
    ],
    forces: ["tectonic", "granite", "volcanic", "ice age"],
  },
  {
    id: "yarra", name: "Yarra Ranges & Lake Eildon",
    anchors: [[-37.20,145.90],[-37.85,145.35],[-37.65,145.50],[-37.45,145.75],[-37.80,145.65],[-37.30,145.55]],
    geology: [
      "The Dandenong Ranges are what remains of a huge volcano that collapsed into a caldera about 370 million years ago.",
      "The Cathedral Range is tilted sandstone and conglomerate of similar age, eroded into a sharp ridge.",
      "Around Eildon and the Upper Yarra, the hills are folded marine sediments, deeply cut by rivers.",
    ],
    forces: ["volcanic", "tectonic", "erosion"],
  },
  {
    id: "goldfields", name: "Goldfields & Macedon Ranges",
    anchors: [[-36.76,144.28],[-37.06,144.21],[-37.55,143.86],[-37.40,144.60],[-37.25,144.45],[-37.05,143.75]],
    geology: [
      "The bedrock is sea-floor mud and sand about 480 to 440 million years old, folded into slate. Quartz veins carrying gold were squeezed into the cracks as the rocks were heated and pressed.",
      "Later volcanoes built Mt Macedon and the Hanging Rock, which formed from thick lava about 6 million years ago.",
      "Rivers and erosion freed gold from the reefs into gravels, where the first miners found it.",
    ],
    forces: ["tectonic", "volcanic", "erosion"],
  },
  {
    id: "murray", name: "Mallee, Murray & Northern Plains",
    anchors: [[-35.30,142.20],[-34.20,142.15],[-35.70,143.90],[-36.10,144.75],[-36.38,145.40],[-36.12,146.89],[-36.36,146.30]],
    geology: [
      "The Murray Basin was flooded by a shallow sea until about 5 million years ago. As it drained away it left lines of old beach ridges across the Mallee.",
      "Dry, windy ice-age climates heaped the red sand into the east–west dunes seen today, and left salt lakes such as Lake Tyrrell.",
      "Further east the plains are river silt and sand spread by the Murray, Goulburn and Ovens rivers.",
    ],
    forces: ["sea level", "sediment", "ice age"],
  },
];

function regionFor(lat, lon){
  let best = null, bestD = Infinity;
  for(const r of REGIONS) for(const [a,b] of r.anchors){
    const d = Math.hypot(lat - a, (lon - b) * Math.cos(lat * Math.PI / 180));
    if(d < bestD){ bestD = d; best = r; }
  }
  return {region: best, km: bestD * 111};
}
