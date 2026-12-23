// Weather for each hit-list activity, using the same rules as the other tabs:
//   climb         -> Climbing tab: Good / Fair / Poor from rain, heat, cold, wind and rain on the rock before.
//   dive, snorkel -> Snorkelling tab: Good / Marginal / Poor from wind, wind chop, swell, tide and visibility.
//   anything else -> Hiking tab: 4-day forecast (with snowfall for snow).
// All from Open-Meteo. wxHTML(activity) returns the HTML for the activity's page.
"use strict";
const WX_TZ = "Australia%2FMelbourne";
const WMO = {0:"Clear",1:"Mostly sunny",2:"Partly cloudy",3:"Cloudy",45:"Fog",48:"Fog",51:"Drizzle",53:"Drizzle",55:"Drizzle",56:"Freezing drizzle",57:"Freezing drizzle",61:"Light rain",63:"Rain",65:"Heavy rain",66:"Freezing rain",67:"Freezing rain",71:"Light snow",73:"Snow",75:"Heavy snow",77:"Snow",80:"Showers",81:"Showers",82:"Heavy showers",85:"Snow showers",86:"Snow showers",95:"Thunderstorms",96:"Thunderstorms",99:"Thunderstorms"};
const wxCache = new Map();
const wxGet = url => { if(!wxCache.has(url)) wxCache.set(url, fetch(url).then(r => { if(!r.ok) throw new Error("Open-Meteo " + r.status); return r.json(); }).catch(e => { wxCache.delete(url); throw e; })); return wxCache.get(url); };
const wxDay = (iso, i) => i === 0 ? "Today" : new Date(iso + "T12:00").toLocaleDateString("en-AU", {weekday:"short"});
const kindOf = a => a.type === "climb" ? "climb" : a.type === "dive" || a.type === "snorkel" ? "dive" : "hike";
const DOT = {good:"#2e9d4a", fair:"#e0a416", poor:"#d4452c"};
const dot = (r, s = 12) => `<i style="display:inline-block;width:${s}px;height:${s}px;border-radius:50%;background:${DOT[r] || "#8a979d"};vertical-align:-1px;margin-right:5px"></i>`;

// ---------- Climbing (same rule as the Climbing tab) ----------
function climbRate(rock, D, i){
  const d = D[i + 2], prev1 = D[i + 1].rain, prev2 = D[i].rain;   // the series starts two days before today
  const poor = [], fair = [];
  if(d.rain >= 2 || d.prob >= 60) poor.push("Rain likely");
  else if(d.rain >= 0.3 || d.prob >= 30) fair.push("Chance of showers");
  if(d.tmax >= 34) poor.push("Very hot"); else if(d.tmax >= 29) fair.push("Hot in the sun");
  if(d.tmax <= 7) poor.push("Very cold"); else if(d.tmax <= 11) fair.push("Cold");
  if(d.wind >= 45) poor.push("Very windy"); else if(d.wind >= 30) fair.push("Windy");
  if(rock === "sandstone" && (prev1 >= 1 || prev2 >= 5)) poor.push("Sandstone may still be wet from recent rain");
  else if(prev1 >= 5) fair.push("Rock may be damp after recent rain");
  if(poor.length) return {r:"poor", label:"Poor", why:poor.concat(fair)};
  if(fair.length) return {r:"fair", label:"Fair", why:fair};
  return {r:"good", label:"Good", why:["Dry, mild and calm enough"]};
}
async function wxClimb(a){
  const j = await wxGet(`https://api.open-meteo.com/v1/forecast?latitude=${a.lat}&longitude=${a.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max&past_days=2&forecast_days=4&timezone=${WX_TZ}`);
  const x = j.daily, D = x.time.map((t, i) => ({t, code:x.weather_code[i], tmax:x.temperature_2m_max[i], tmin:x.temperature_2m_min[i],
    rain:x.precipitation_sum[i] ?? 0, prob:x.precipitation_probability_max[i] ?? 0, wind:x.wind_speed_10m_max[i], gust:x.wind_gusts_10m_max[i]}));
  const days = D.slice(2), r0 = climbRate(a.rock, D, 0);
  return `<div class="card verdict">${dot(r0.r, 18)}<div><b>${r0.label} for climbing today</b><div class="meta">${r0.why.join(" · ")}</div></div></div>
    <div class="card"><h4>4-day climbing forecast</h4><table class="fc"><thead><tr><th>Day</th><th>Weather</th><th>°C</th><th>Rain</th><th>Wind</th></tr></thead><tbody>
    ${days.map((d, i) => { const r = climbRate(a.rock, D, i); return `<tr><td>${dot(r.r, 10)}<b>${wxDay(d.t, i)}</b></td><td>${WMO[d.code] || ""}</td><td><b>${Math.round(d.tmax)}°</b> / ${Math.round(d.tmin)}°</td><td>${d.rain.toFixed(1)} mm<div class="meta">${d.prob}%</div></td><td>${Math.round(d.wind)} km/h<div class="meta">gust ${Math.round(d.gust)}</div></td></tr>`; }).join("")}
    </tbody></table><p class="meta" style="margin-top:6px">Same rules as the Climbing tab: rain, heat, cold, wind, and rain on the rock in the two days before${a.rock === "sandstone" ? " (sandstone needs longer to dry)" : ""}.</p></div>`;
}

// ---------- Hiking (same forecast as the Hiking tab) ----------
async function wxHike(a){
  const snow = a.type === "snow";
  const j = await wxGet(`https://api.open-meteo.com/v1/forecast?latitude=${a.lat}&longitude=${a.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max${snow ? ",snowfall_sum" : ""}&forecast_days=4&timezone=${WX_TZ}`);
  const D = j.daily;
  return `<div class="card"><h4>4-day forecast</h4><table class="fc"><thead><tr><th>Day</th><th>Weather</th><th>°C</th><th>Rain</th>${snow ? "<th>Snow</th>" : ""}<th>Wind</th></tr></thead><tbody>` +
    D.time.map((t, i) => `<tr><td><b>${wxDay(t, i)}</b></td><td>${WMO[D.weather_code[i]] || ""}</td><td><b>${Math.round(D.temperature_2m_max[i])}°</b> / ${Math.round(D.temperature_2m_min[i])}°</td><td>${(D.precipitation_sum[i] ?? 0).toFixed(1)} mm<div class="meta">${D.precipitation_probability_max[i] ?? 0}%</div></td>${snow ? `<td>${(D.snowfall_sum[i] ?? 0).toFixed(1)} cm</td>` : ""}<td>${Math.round(D.wind_speed_10m_max[i])} km/h<div class="meta">gust ${Math.round(D.wind_gusts_10m_max[i])}</div></td></tr>`).join("") +
    `</tbody></table><p class="meta" style="margin-top:6px">Forecast for the spot itself${snow ? "; on the high peaks it can be much colder and windier" : ""}.</p></div>`;
}

// ---------- Diving and snorkelling (same rules as the Snorkelling tab) ----------
const SN = {onGreen:10, crossGreen:15, offGreen:25, onPoor:25, windMax:40, seaGood:0.5, seaPoor:1.5};
const SN_REFS = [{lat:-38.55,lon:144.05,ocean:1},{lat:-38.42,lon:144.35,ocean:1},{lat:-38.34,lon:144.60,ocean:1},{lat:-38.47,lon:144.85,ocean:1},
  {lat:-38.53,lon:145.05,ocean:1},{lat:-38.60,lon:145.25,ocean:1},{lat:-38.05,lon:144.85,ocean:0},{lat:-38.40,lon:145.20,ocean:0}];
const PTS = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
const compass = deg => PTS[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
const angle = (a, b) => { const d = Math.abs(((a - b) % 360 + 360) % 360); return d > 180 ? 360 - d : d; };
const near = (a, b) => Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos(38 * Math.PI / 180));
function fetchAt(a, dir){
  if(!a.fetch) return null;
  const k = Math.round(dir / 22.5) % 16, f = a.fetch;
  return (f[(k + 15) % 16] + 2 * f[k] + f[(k + 1) % 16]) / 4;
}
function chop(kmh, fetchKm){
  const U = kmh / 3.6; if(U < 0.5 || fetchKm <= 0) return 0;
  const F = Math.min(fetchKm, 80) * 1000;
  return Math.min(0.0016 * U * Math.sqrt(F / 9.81), 0.0248 * U * U);
}
function exposure(a, swDir){
  if(a.ocean){ if(a.face == null) return 1; const d = angle(swDir ?? a.face, a.face); return d <= 70 ? 1 : d <= 110 ? 0.8 : 0.5; }
  const h = a.heads ?? 99; return h < 6 ? 0.4 : h < 12 ? 0.15 : 0;
}
function seaAt(a, W, Dir, sw, swd){
  const open = a.face == null, rel = open ? null : angle(Dir, a.face);
  const aspect = open ? "open water" : rel <= 60 ? "onshore" : rel >= 120 ? "offshore" : "cross-shore";
  let F = fetchAt(a, Dir); if(F == null) F = aspect === "offshore" ? 0.3 : aspect === "onshore" ? 15 : 5;
  const wave = chop(W, F), swell = (sw ?? 0) * exposure(a, swd);
  return {aspect, wave, swell, sea:Math.sqrt(wave * wave + swell * swell)};
}
function diveRate(a, W, Dir, sw, swd){
  if(W == null || Dir == null) return null;
  const s = seaAt(a, W, Dir, sw, swd), why = [];
  const okWind = a.ocean ? (s.aspect === "offshore" || s.aspect === "open water") && W < SN.offGreen
    : W < ({onshore:SN.onGreen, "cross-shore":SN.crossGreen, offshore:SN.offGreen, "open water":SN.crossGreen})[s.aspect];
  let r;
  if((s.aspect === "onshore" && W > SN.onPoor) || (s.aspect === "open water" && W > SN.onPoor) || W > SN.windMax || s.sea > SN.seaPoor){
    r = "poor";
    if(W > SN.windMax) why.push(`wind over ${SN.windMax} km/h`); else if(W > SN.onPoor && s.aspect !== "offshore" && s.aspect !== "cross-shore") why.push(`${s.aspect === "onshore" ? "onshore " : ""}wind over ${SN.onPoor} km/h`);
    if(s.sea > SN.seaPoor) why.push(`sea over ${SN.seaPoor} m`);
  } else if(okWind && s.sea < SN.seaGood){ r = "good"; why.push(`sea under ${SN.seaGood} m and light wind`); }
  else { r = "fair"; if(!okWind) why.push(`wind ${Math.round(W)} km/h`); if(s.sea >= SN.seaGood) why.push(`sea ${s.sea.toFixed(1)} m`); }
  return {r, why, W, Dir, ...s};
}
async function wxDive(a){
  const ref = SN_REFS.map((r, k) => ({k, d:near(a, r)})).filter(x => !a.ocean || SN_REFS[x.k].ocean).sort((x, y) => x.d - y.d);
  const sref = a.ocean ? SN_REFS[ref[0].k] : SN_REFS[2];   // sheltered water: swell comes in through the Heads
  const tref = SN_REFS.map((r, k) => ({k, d:near(a, r)})).sort((x, y) => x.d - y.d)[0].k;
  const [w, m, t] = await Promise.all([
    wxGet(`https://api.open-meteo.com/v1/forecast?latitude=${a.lat}&longitude=${a.lon}&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=sunrise,sunset&past_days=2&forecast_days=8&timezone=${WX_TZ}`),
    wxGet(`https://marine-api.open-meteo.com/v1/marine?latitude=${sref.lat}&longitude=${sref.lon}&hourly=swell_wave_height,swell_wave_direction,swell_wave_period&past_days=2&forecast_days=8&timezone=${WX_TZ}`),
    wxGet(`https://marine-api.open-meteo.com/v1/marine?latitude=${SN_REFS[tref].lat}&longitude=${SN_REFS[tref].lon}&hourly=sea_level_height_msl&past_days=2&forecast_days=8&timezone=${WX_TZ}`),
  ]);
  const H = w.hourly, M = m.hourly, Z = t.hourly.sea_level_height_msl, P = 48;
  const at = i => diveRate(a, H.wind_speed_10m[i], H.wind_direction_10m[i], M.swell_wave_height[i], M.swell_wave_direction[i]);
  // Past 48 hours: average wind and sea, and what that means for visibility (as the Snorkelling tab).
  const nowKey = new Intl.DateTimeFormat("en-CA", {timeZone:"Australia/Melbourne", year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", hourCycle:"h23"}).formatToParts(new Date()).reduce((o, x) => (o[x.type] = x.value, o), {});
  const now = Math.max(P, H.time.indexOf(`${nowKey.year}-${nowKey.month}-${nowKey.day}T${nowKey.hour}:00`));
  let n = 0, sum = 0, seaSum = 0;
  for(let i = now - 48; i < now; i++){ const W = H.wind_speed_10m[i], D = H.wind_direction_10m[i]; if(W == null || D == null) continue; n++; sum += W; seaSum += seaAt(a, W, D, M.swell_wave_height[i], M.swell_wave_direction[i]).sea; }
  const mean = sum / (n || 1), seaMean = seaSum / (n || 1);
  const vis = seaMean >= SN.seaGood || mean >= 22 ? "poor" : seaMean < 0.3 && mean < 12 ? "good" : "fair";
  const visTxt = {good:"visibility likely good", fair:"visibility likely fair", poor:"visibility may be reduced"}[vis];
  const strength = mean < 12 ? "light" : mean < 22 ? "moderate" : mean < 35 ? "fresh" : "strong";
  // Tide at an hour: incoming or outgoing, and high or low within an hour of a turn.
  const tide = i => { if(Z[i] == null || Z[i+1] == null) return ""; const turn = k => Z[k-1] != null && Z[k+1] != null && ((Z[k] > Z[k-1] && Z[k] >= Z[k+1]) || (Z[k] < Z[k-1] && Z[k] <= Z[k+1]));
    for(const k of [i-1, i, i+1]) if(turn(k)) return Z[k] > Z[k-1] ? "high tide" : "low tide"; return Z[i+1] > Z[i] ? "incoming tide" : "outgoing tide"; };
  const RANK = {good:0, fair:1, poor:2}, LBL = {good:"Good", fair:"Marginal", poor:"Poor"};
  // Each day: the best daylight window (7 am to 6 pm) and the conditions in it.
  const days = [0, 1, 2, 3, 4, 5, 6, 7].map(d => {
    const base = P + d * 24, hrs = [];
    for(let h = d ? 7 : Math.min(18, Math.max(7, now - P)); h <= 18; h++){ const e = at(base + h); if(e) hrs.push({h, e}); }
    if(!hrs.length) return null;
    const best = Math.min(...hrs.map(x => RANK[x.e.r]));
    const run = hrs.filter(x => RANK[x.e.r] === best);
    const mid = run[Math.floor(run.length / 2)];
    const fmt = h => h === 12 ? "12 pm" : h > 12 ? (h - 12) + " pm" : h + " am";
    return {t:H.time[base].slice(0, 10), r:Object.keys(RANK)[best], from:fmt(run[0].h), to:fmt(run[run.length - 1].h + 1), e:mid.e, tide:tide(base + mid.h)};
  }).filter(Boolean);
  const today = days[0]; a.now = today.r;   // for the dots in the list
  const ahead = days.map(x => ({date:x.t, r:x.r})); a.weekend = twoDays(ahead).weekend.r;
  const head = x => `${x.e.W < 5 ? "Calm" : x.e.W < 15 ? "Light" : x.e.W < 25 ? "Moderate" : x.e.W < 40 ? "Fresh" : "Strong"} ${compass(x.e.Dir)} wind ${Math.round(x.e.W)} km/h, ${x.e.sea < 0.2 ? "flat water" : x.e.sea < SN.seaGood ? "small chop" : x.e.sea <= 1 ? "choppy" : "rough"} (${x.e.sea.toFixed(1)} m)${x.tide ? ", " + x.tide : ""}`;
  return `<div class="card verdict">${dot(today.r, 18)}<div><b>${LBL[today.r]} today, ${today.from} to ${today.to}</b><div class="meta">${head(today)}</div></div></div>
    ${lookAhead(ahead)}
    <div class="card"><h4>Past 48 hours</h4><p>${strength[0].toUpperCase() + strength.slice(1)} winds, average sea ${seaMean.toFixed(1)} m: <b>${visTxt}</b>.</p></div>
    <div class="card"><h4>4-day outlook</h4><table class="fc"><thead><tr><th>Day</th><th>Best window</th><th>Conditions</th></tr></thead><tbody>
    ${days.slice(0, 4).map((x, i) => `<tr><td>${dot(x.r, 10)}<b>${wxDay(x.t, i)}</b><div class="meta">${LBL[x.r]}</div></td><td>${x.from}–${x.to}</td><td>${head(x)}</td></tr>`).join("")}
    </tbody></table><p class="meta" style="margin-top:6px">Same rules as the Snorkelling tab: Good needs sea under ${SN.seaGood} m and a light wind; over ${SN.onPoor} km/h${a.face == null ? " in open water" : " onshore"} or sea over ${SN.seaPoor} m is Poor. Wind chop is worked out from how much open water the wind blows across.</p></div>`;
}

function wxHTML(a){
  const k = kindOf(a);
  if(a.ideal) return wxHike(a);   // rated against its own ideal conditions instead (conditions.js)
  return (k === "climb" ? wxClimb(a) : k === "dive" ? wxDive(a) : wxHike(a));
}
