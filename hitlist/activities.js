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
const TYPES = {
  canyon:  {label:"Canyoning",   color:"#1f8a8a"},
  water:   {label:"On the water", color:"#1f6fd1"},
  dive:    {label:"Diving",      color:"#0d3f8f"},
  snorkel: {label:"Snorkelling", color:"#0d7fa3"},
  bike:    {label:"Mountain biking", color:"#b5541c"},
  camp:    {label:"Camping",     color:"#2e8b3e"},
  snow:    {label:"Snow",        color:"#6a5acd"},
  climb:   {label:"Climbing",    color:"#c0392b"},
  other:   {label:"Other",       color:"#5f6d75"},
};

const ACTIVITIES = [
  {name:"Running Jump canyon", place:"Mount Buffalo National Park", type:"canyon", lat:-36.7698, lon:146.7734, zoom:14,
   note:"Running Jump Creek, on the side of the Buffalo plateau."},
  {name:"Warrandyte pack rafting", place:"Warrandyte", type:"water", lat:-37.7405, lon:145.2195, zoom:14,
   note:"The Yarra through Warrandyte State Park."},
  {name:"Freedive boat trip", place:"South Channel Fort, Port Phillip", type:"dive", lat:-38.3065, lon:144.8015, zoom:13,
   note:"Boat trip out to the old fort island in the south of the bay.",
   ocean:0, heads:11, fetch:[50,45,30,20,15,12,8,5,4,4,5,7,10,15,30,50]},
  {name:"Wakeboard park", place:"Mordialloc (Melbourne Cable Park, Carrum)", type:"water", lat:-38.0539, lon:145.1503, zoom:15},
  {name:"Warburton bike park", place:"Warburton", type:"bike", lat:-37.7546, lon:145.6888, zoom:13,
   note:"Warburton Mountain Bike Destination, trails from town."},
  {name:"Sorrento back beach camp", place:"Sorrento", type:"camp", lat:-38.3458, lon:144.7248, zoom:14},
  {name:"Hammock wild camp", place:"Belgrave", type:"camp", lat:-37.9090, lon:145.3553, zoom:13},
  {name:"Backcountry skiing", place:"Mount Bogong, Cleve Cole Memorial Hut", type:"snow", lat:-36.7559, lon:147.3273, zoom:13},
  {name:"Winter climbing", place:"Mount Feathertop", type:"snow", lat:-36.8942, lon:147.1381, zoom:13},
  {name:"'Boogie till you puke', grade 21", place:"Mount Macedon, Camels Hump", type:"climb", lat:-37.3706, lon:144.5975, zoom:16,
   note:"Rock climb at Camels Hump.", rock:"trachyte"},
];
