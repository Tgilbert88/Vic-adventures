// Where each gauge on the Whitehorse Canoe Club levels page is, keyed by the club's river name.
// "gauge" is the Bureau of Meteorology station the club links to. Positions are the gauge's town or
// bridge, so they're approximate (within a few km). A river the club adds later still shows in the list,
// just without a pin, until it's added here.
const GAUGES = {
  "Big River":                         {gauge:"Goulburn River at Dohertys", lat:-37.329, lon:146.137, area:"Upper Goulburn"},
  "Deep Creek at Bulla North":         {gauge:"Deep Creek at Bulla", lat:-37.6355, lon:144.801, area:"Melbourne's north-west"},
  "Delatite at Tonga Bridge":          {gauge:"Delatite River at Tonga Bridge", lat:-37.155, lon:146.13, area:"Near Mansfield"},
  "Goulburn R at Lake Eildon D/S":     {gauge:"Goulburn River at Lake Eildon (below the dam)", lat:-37.228, lon:145.912, area:"Eildon"},
  "Indi River at Biggara":             {gauge:"Murray River at Biggara", lat:-36.342, lon:148.012, area:"Upper Murray"},
  "Jamieson R at Gerrans Bridge":      {gauge:"Jamieson River at Gerrang Bridge", lat:-37.393, lon:146.178, area:"Near Jamieson"},
  "King River - Cheshunt Gauge":       {gauge:"King River at Cheshunt", lat:-36.799, lon:146.431, area:"King Valley"},
  "Macalister River at Licola":        {gauge:"Macalister River at Licola", lat:-37.628, lon:146.624, area:"Gippsland high country"},
  "Mitchell River at Glenaladale":     {gauge:"Mitchell River at Glenaladale", lat:-37.765, lon:147.375, area:"East Gippsland"},
  "Mitta Mitta at Hinnomunjie":        {gauge:"Mitta Mitta River at Hinnomunjie", lat:-36.95, lon:147.61, area:"Near Omeo"},
  "Mitta Mitta at Tallandoon":         {gauge:"Mitta Mitta River at Tallandoon", lat:-36.412, lon:147.232, area:"Below Dartmouth Dam"},
  "Ovens River at Bright":             {gauge:"Ovens River at Bright", lat:-36.7285, lon:146.961, area:"Bright"},
  "Rubicon River at Rubicon":          {gauge:"Rubicon River at Rubicon", lat:-37.294, lon:145.819, area:"Near Thornton"},
  "Seven Creeks Polly Mcquinns gauge": {gauge:"Seven Creeks at Polly McQuinns Weir", lat:-36.907, lon:145.733, area:"Strathbogie Ranges"},
  "Snowy Ck at Granite Flat":          {gauge:"Snowy Creek at Granite Flat", lat:-36.57, lon:147.41, area:"Near Mitta Mitta"},
  "Snowy River at McKillops Bridge":   {gauge:"Snowy River at McKillops Bridge", lat:-37.0842, lon:148.4133, area:"Snowy River National Park"},
  "Thomson River at Coopers Creek":    {gauge:"Thomson River at Coopers Creek", lat:-37.9875, lon:146.4237, area:"Near Walhalla"},
  "Yarra at Millgrove (near Warburton)": {gauge:"Yarra River at Millgrove", lat:-37.7515, lon:145.6612, area:"Upper Yarra"},
  "Yarra at Warrandyte":               {gauge:"Yarra River at Warrandyte", lat:-37.7432, lon:145.216, area:"Melbourne"},
};

// Whitehorse Canoe Club river maps (PDFs on the club's site, https://www.whitehorsecanoeclub.com/charts.php),
// matched to the gauge that reads that river. "geo" marks the georeferenced maps, which work offline with a
// GPS dot in apps such as Avenza Maps. Maps with no gauge above are listed under "Other river maps".
const MAP_BASE = "https://www.whitehorsecanoeclub.com/_download/maps/";
const RIVER_MAPS = [
  {river:"Big River", section:"Enoch Point to Eildon-Jamieson Rd bridge", file:"03_BIG_RIVER_V1.pdf", gauges:["Big River"]},
  {river:"Delatite", section:"Mount Buller Road to Hearns bridge", file:"05_DELATITE_RIVER_V1.pdf", gauges:["Delatite at Tonga Bridge"]},
  {river:"Indi (Upper Murray)", section:"Murray Gates", file:"Georeferenced/Indi_1.1.pdf", geo:true, gauges:["Indi River at Biggara"]},
  {river:"Jamieson", section:"Low Saddle Road Bridge to Wrens Flat to Gerrang Bridge", file:"06_JAMIESON_UPPER_and_LOWER_V1.pdf", gauges:["Jamieson R at Gerrans Bridge"]},
  {river:"King", section:"Lake William Hovell to Cheshunt South", file:"Georeferenced/King_River_Lake_William_Hovell_to_Cheshunt_South_v2.0.pdf", geo:true, gauges:["King River - Cheshunt Gauge"]},
  {river:"Mitchell", section:"Waterford to Glenaladale", file:"Georeferenced/Mitchell_River_Waterford_to_Glenaladale_v2.0.pdf", geo:true, gauges:["Mitchell River at Glenaladale"]},
  {river:"Mitta Mitta", section:"Big River Bridge to Hinnomunjie Bridge (the gorge)", file:"Georeferenced/Mitta_Mitta_Gorge_1.0.pdf", geo:true, gauges:["Mitta Mitta at Hinnomunjie"]},
  {river:"Cobungra & Bundara", section:"Cobungra (Dry Gully Road to Mitta Mitta River) and Lower Bundara", file:"Georeferenced/Cobungra_Bundara_1.4.pdf", geo:true, gauges:["Mitta Mitta at Hinnomunjie"], note:"Upstream tributaries; the Hinnomunjie gauge is the nearest guide"},
  {river:"Buckland & Ovens", section:"Buckland (Harris Lane to Mt Buffalo Road) and Ovens (Hawthorn Lane to Ashwood Avenue)", file:"13_OVENSBUCKLAND_RIVERS_V1.pdf", gauges:["Ovens River at Bright"]},
  {river:"Seven Creeks", section:"Polly McQuinn's Weir to Gooram Falls", file:"Georeferenced/Seven_Creeks_1.1.pdf", geo:true, gauges:["Seven Creeks Polly Mcquinns gauge"]},
  {river:"Snowy Creek", section:"Bogong Branch to Mitta Mitta", file:"15_SNOWY_CREEK_V1.pdf", gauges:["Snowy Ck at Granite Flat"]},
  {river:"Snowy River", section:"McKillops Bridge to Gorge end", file:"17_SNOWY_RIVER_V1.pdf", gauges:["Snowy River at McKillops Bridge"]},
  {river:"Snowy River", section:"Gorge end to Buchan River", file:"19_SNOWY_RIVER_V1.pdf", gauges:["Snowy River at McKillops Bridge"]},
  {river:"Thomson", section:"Thomson Reservoir to Bruntons Bridge", file:"21_THOMSON_RIVER_V2.pdf", gauges:["Thomson River at Coopers Creek"]},
  {river:"Thomson", section:"Bruntons Bridge to Cowarr Weir", file:"23_THOMSON_RIVER_V1.pdf", gauges:["Thomson River at Coopers Creek"]},
  {river:"Yarra", section:"Yarra Glen to Witton's Reserve", file:"25_YARRA_RIVER_V1.pdf", gauges:["Yarra at Warrandyte"]},
  {river:"Yarra", section:"Bouchiers Road to Westerfolds Park", file:"27_YARRA_RIVER_V1.pdf", gauges:["Yarra at Warrandyte"]},
  {river:"Avon", section:"Huggetts Crossing to Wombat Flat", file:"Georeferenced/Avon_2.0.pdf", geo:true, gauges:[]},
  {river:"Middle Creek", section:"Fitzgerald Road Bridge to Mitta Mitta River", file:"Georeferenced/Middle_Creek_1.4.pdf", geo:true, gauges:[]},
  {river:"Swampy Plain (NSW)", section:"Alpine Way to Waterfall Farm Bridge", file:"Georeferenced/Swampy_Plain_River_1.pdf", geo:true, gauges:[]},
  {river:"Eucumbene (NSW)", section:"Kiandra Bridge to Lake Eucumbene", file:"Georeferenced/Eucumbene_1.2.pdf", geo:true, gauges:[]},
  {river:"Snowy River (NSW)", section:"Upper section and Spencers Creek", file:"Georeferenced/Snowy_River_1_Charlottes_Pass_to_Guthega_Dam_v1.pdf", geo:true, gauges:[]},
  {river:"Snowy River (NSW)", section:"Guthega Power Station (Munyang) to Island Bend", file:"Georeferenced/Snowy_River_2_Munyang_to_Island_Bend_1.2.pdf", geo:true, gauges:[]},
  {river:"Snowy River (NSW)", section:"Beloka Gorge", file:"Georeferenced/Snowy_River_3_Beloka_Gorge_1.6.pdf", geo:true, gauges:[]},
  {river:"Thredbo (NSW)", section:"Dead Horse Gap to Skitube", file:"Georeferenced/Thredbo_River_1_Dead_Horse_Gap_to_Skitube_1.2.pdf", geo:true, gauges:[]},
  {river:"Thredbo (NSW)", section:"Skitube to Lake Jindabyne", file:"Georeferenced/Thredbo_River_2_Skitube_to_Lake_1.2.pdf", geo:true, gauges:[]},
];
