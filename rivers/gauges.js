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
