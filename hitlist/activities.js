// Your hit list. Add an activity by copying a line and changing it:
//   name: what it is · place: where · type: one of the TYPES below · lat/lon: the spot (right-click in
//   Google Maps to copy them) · zoom: how close to zoom in (12 = area, 15 = a few streets, 17 = right on it)
//   note (optional): a line of detail
// The weather shown depends on the type:
//   climb          -> the Climbing tab's rating (rain, heat, cold, wind, wet rock). Add rock:"sandstone" for
//                     sandstone crags, which need longer to dry after rain.
//   dive, snorkel  -> the Snorkelling tab's rating (wind, swell and chop, tide, visibility). Give face: the
//                     direction the shore faces out to sea in degrees (leave it out for a boat dive out in
//                     open water), ocean: 1 if open to Bass Strait swell, and fetch: open water in km in 16
//                     directions N, NNE, NE ... NNW (how far wind can build waves before reaching the spot).
//   anything else  -> the Hiking tab's 4-day forecast (snow also shows snowfall).
// ideal (optional): your ideal conditions. text is shown on the page; rules are the checks that rate each day
//   Good, Marginal or Not ideal. The rules are listed at the top of conditions.js, where you can also change
//   the limits (such as how much wind counts as low).
// icon (optional): a symbol from the icons folder (freedive, ice-climb, rock-climb), white on transparent.
//   Diving and Climbing have theirs set below; anything without one shows its first letter.
// state: "tas" or "nsw" (leave out for Victoria).
const STATES = {
  vic: {label:"Victoria", bounds:[[-39.15, 141.0], [-34.0, 149.9]]},
  tas: {label:"Tasmania", bounds:[[-43.7, 144.5], [-40.6, 148.5]]},
  nsw: {label:"NSW",      bounds:[[-37.55, 140.95], [-28.1, 153.7]]},
};
const TYPES = {
  canyon:  {label:"Canyoning",   color:"#1f8a8a"},
  water:   {label:"On the water", color:"#1f6fd1"},
  dive:    {label:"Diving",      color:"#0d3f8f", icon:"freedive"},
  snorkel: {label:"Snorkelling", color:"#0d7fa3"},
  bike:    {label:"Mountain biking", color:"#b5541c"},
  camp:    {label:"Camping",     color:"#2e8b3e"},
  hike:    {label:"Hiking",      color:"#8a6d1b"},
  snow:    {label:"Snow",        color:"#6a5acd"},
  climb:   {label:"Climbing",    color:"#c0392b", icon:"rock-climb"},
  other:   {label:"Other",       color:"#5f6d75"},
};

const ACTIVITIES = [
  {name:"Running Jump canyon", place:"Mount Buffalo National Park", type:"canyon", lat:-36.7698, lon:146.7734, zoom:14,
   note:"Running Jump Creek, on the side of the Buffalo plateau.",
   ideal:{text:"Clear, stable river. No rain in the 24 hours before or after.", rules:["dry", "steady"], after:24, gauge:"ovens-river-at-bright",
     how:"Running Jump Creek has no gauge, so the Ovens at Bright is used as a guide to whether local rivers are steady. Look at the creek before you commit."}},
  {name:"Warrandyte pack rafting", place:"Warrandyte", type:"water", lat:-37.7405, lon:145.2195, zoom:14,
   note:"The Yarra through Warrandyte State Park.",
   ideal:{text:"River level rated 'good' on the Rivers tab.", rules:["river"], gauge:"yarra-river-at-warrandyte"}},
  {name:"Freedive boat trip", place:"South Channel Fort, Port Phillip", type:"dive", lat:-38.3065, lon:144.8015, zoom:13,
   note:"Boat trip out to the old fort island in the south of the bay.",
   ocean:0, heads:11, fetch:[50,45,30,20,15,12,8,5,4,4,5,7,10,15,30,50]},
  {name:"Wakeboard park", place:"Mordialloc (Melbourne Cable Park, Carrum)", type:"water", lat:-38.0539, lon:145.1503, zoom:15,
   ideal:{text:"20°C or hotter.", rules:["warm"], temp:20}},
  {name:"Warburton bike park", place:"Warburton", type:"bike", lat:-37.7546, lon:145.6888, zoom:13,
   note:"Warburton Mountain Bike Destination, trails from town."},
  {name:"Sorrento back beach camp", place:"Sorrento", type:"camp", lat:-38.3458, lon:144.7248, zoom:14,
   ideal:{text:"Northerly winds, or light onshore winds, in the evening and through the night.", rules:["seabreeze"],
     how:"Light means 10 km/h or less."}},
  {name:"Hammock wild camp", place:"Belgrave", type:"camp", lat:-37.9090, lon:145.3553, zoom:13},
  {name:"Backcountry skiing", place:"Mount Bogong, Cleve Cole Memorial Hut", type:"snow", lat:-36.7559, lon:147.3273, zoom:13,
   ideal:{text:"Clear, stable weather with recent snowfall.", rules:["snowed", "clear", "calm", "dry"],
     how:"Recent snowfall means 5 cm or more in the last week. Wind on the tops is often stronger than forecast. Check avalanche conditions too."}},
  {name:"Winter climbing", place:"Mount Feathertop", type:"snow", icon:"ice-climb", lat:-36.8942, lon:147.1381, zoom:13,
   ideal:{text:"Clear, stable weather. From May to September, also cold enough for snow and ice.", rules:["clear", "calm", "dry", "wintry"],
     how:"From October to April, a clear, dry day with low wind is rated good. Wind on the tops is often stronger than forecast."}},
  {name:"'Boogie till you puke', grade 21", place:"Mount Macedon, Camels Hump", type:"climb", lat:-37.3706, lon:144.5975, zoom:16,
   note:"Rock climb at Camels Hump.", rock:"trachyte",
   ideal:{text:"Dry weather, with no rain in the last 24 hours.", rules:["dry"]}},
  {name:"Climb Federation Peak", place:"Southwest National Park, Tasmania", type:"climb", state:"tas", lat:-43.2714, lon:146.4758, zoom:13,
   ideal:{text:"Clear, stable weather with low wind and no rain.", rules:["clear", "calm", "dry"],
     how:"Low wind means 15 km/h or less, with gusts up to 45. Wind on the summit is often stronger than forecast."}},
  {name:"Western Arthurs hike", place:"Southwest National Park, Tasmania", type:"hike", state:"tas", lat:-43.1486, lon:146.2715, zoom:12,
   note:"The pin and forecast are at Lake Oberon, partway along the range.",
   ideal:{text:"Clear, stable weather with low wind and no rain.", rules:["clear", "calm", "dry"],
     how:"Low wind means 15 km/h or less, with gusts up to 45. This is a trip of many days, so check a longer forecast as well."}},
  {name:"Sea cliff climbing", place:"Freycinet National Park, Tasmania", type:"climb", state:"tas", lat:-42.1046, lon:148.3391, zoom:14,
   note:"The pin is at Whitewater Wall, near Coles Bay.",
   ideal:{text:"No rain in the 24 hours before, on the day, or in the next 24 hours.", rules:["dry"], after:24,
     how:"This doesn't check swell, so look at the sea before climbing near the water."}},
  {name:"Ice climbing, Blue Lake", place:"Kosciuszko National Park, NSW", type:"snow", icon:"ice-climb", state:"nsw", lat:-36.4038, lon:148.3147, zoom:14,
   ideal:{text:"A long period below freezing beforehand, snow in the last week, then stable with no snow or rain for the next 48 hours.",
     rules:["frozen", "snowed", "dry", "clear"], after:48,
     how:"Recent snow means 5 cm or more in the last week. Check the ice and avalanche conditions too."}},
];
