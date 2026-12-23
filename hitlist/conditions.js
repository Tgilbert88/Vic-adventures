// Rates each activity against its own ideal conditions (the `ideal` line in activities.js).
// ideal.rules lists the checks; the worst check decides the day: Good, Marginal or Not ideal.
//   dry        no rain in the 24 h before, on the day, and (after:hours) for that long afterwards
//   clear      clear skies and no storms            calm   low wind
//   warm       day reaches this many °C             snowed fresh snow in the last week
//   wintry     cold enough for snow and ice (May to September only)    frozen below freezing for the past week
//   seabreeze  northerly, or light wind from any side, from 6 pm to 6 am
//   river      river level in this Rivers tab gauge's "good" band
//   steady     that gauge hasn't moved much in the last 24 h
// "The day" is 8 am to 6 pm (from now, if it's today). Weather is Open-Meteo's hourly forecast for the spot.
"use strict";
const CPAST = 7, CDAYS = 8, CNEXT = 10;    // a week back for snow and cold; 8 days always reaches the next full weekend,
const CSHOW = 4;                           // plus two spare for "next 48 hours". The day buttons show the first 4.
const CLBL = {good:"Good", fair:"Marginal", poor:"Not ideal"}, CRANK = {good:0, fair:1, poor:2};
const RATED = ACTIVITIES.filter(a => a.ideal && a.ideal.rules);
const melbHour = () => { const p = new Intl.DateTimeFormat("en-GB", {timeZone:"Australia/Melbourne", hour:"2-digit", minute:"2-digit", hourCycle:"h23"}).format(new Date()).split(":"); return +p[0] + p[1] / 60; };

// One request covers every rated activity.
let condP = null;
function condData(){
  if(condP) return condP;
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${RATED.map(a => a.lat).join(",")}&longitude=${RATED.map(a => a.lon).join(",")}&hourly=temperature_2m,precipitation,snowfall,cloud_cover,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m&past_days=${CPAST}&forecast_days=${CNEXT}&timezone=${WX_TZ}`;
  return condP = wxGet(u).then(j => new Map((Array.isArray(j) ? j : [j]).map((x, i) => [RATED[i].id, x.hourly]))).catch(e => { condP = null; throw e; });
}
let riverP = null;
function riverData(){
  if(riverP) return riverP;
  const get = f => fetch(`../rivers/${f}?v=${Math.floor(Date.now() / 6e5)}`).then(r => { if(!r.ok) throw new Error(r.status); return r.json(); });
  return riverP = Promise.all([get("gauges.json"), get("levels.json")]).then(([g, l]) => id => ({g:g.gauges.find(x => x.id === id), ...(l.readings[id] || {})})).catch(e => { riverP = null; throw e; });
}

// Values for hours s to e. Rain and snow are totals for the hour just gone, so those start one later.
const span = (H, k, s, e) => { const v = H[k].slice(s, e + 1).filter(x => x != null); if(v.length < (e - s + 1) * 0.9) throw new Error("gap in forecast"); return v; };
const total = (H, k, s, e) => span(H, k, s + 1, e).reduce((x, y) => x + y, 0);
const avg = v => v.reduce((x, y) => x + y, 0) / v.length;
const grade = (v, good, fair) => v <= good ? "good" : v <= fair ? "fair" : "poor";   // lower is better
const mm = v => v < 0.05 ? "none" : v.toFixed(1) + " mm";

// Wind in words. Light and Low match the limits used for the ratings (10 and 15 km/h).
const windWord = w => w <= 5 ? "Calm" : w <= 10 ? "Light wind" : w <= 15 ? "Low wind" : w <= 25 ? "Breezy" : w <= 35 ? "Windy" : w <= 60 ? "Strong wind" : "Gale-force wind";

const RULES = {
  dry(c, a){
    const after = a.ideal.after || 0, one = (label, s, e) => { const v = total(c.H, "precipitation", s, e); return {label, r:grade(v, 0.2, 1), txt:mm(v)}; };
    return [one("Rain in the 24 h before", c.s - 24, c.s), one(c.today ? "Rain for the rest of today" : "Rain on the day", c.s, c.e), ...(after ? [one(`Rain or snow in the ${after} h after`, c.e, c.e + after)] : [])];
  },
  clear(c){
    const cloud = avg(span(c.H, "cloud_cover", c.s, c.e)), codes = span(c.H, "weather_code", c.s, c.e);
    const storm = codes.some(x => x >= 95), fog = codes.filter(x => x === 45 || x === 48).length > codes.length / 4;
    const wet = total(c.H, "precipitation", c.s, c.e), snow = total(c.H, "snowfall", c.s, c.e) >= 0.5;
    const settled = total(c.H, "precipitation", c.s - 24, c.e + 24) < 0.2;   // dry the day before, on the day and the day after
    const night = c.s >= c.d0 + 19;
    // In words. Rain and storms come first, then fog, then how much of the sky is covered.
    const sky = storm ? "Stormy" : snow ? "Snowy" : wet >= 5 ? "Rainy" : wet >= 0.2 ? "Unsettled, some rain" : fog ? "Foggy"
      : cloud > 90 ? "Overcast" : cloud > 80 ? "Cloudy" : cloud > 50 ? "Partly cloudy"
      : (night ? (cloud > 20 ? "Mostly clear" : "Clear") : cloud > 20 ? "Mostly sunny" : "Sunny") + (settled ? " and stable" : "");
    const r = storm ? "poor" : grade(cloud, 50, 80);
    return [{label:sky, r: r === "good" && (fog || wet >= 0.2) ? "fair" : r, txt:`${Math.round(cloud)}% cloud`}];
  },
  calm(c){
    const w = Math.max(...span(c.H, "wind_speed_10m", c.s, c.e)), g = Math.max(...span(c.H, "wind_gusts_10m", c.s, c.e));
    return [{label:windWord(w) + (g > 65 ? ", strong gusts" : g > 45 ? ", gusty" : ""), r: w <= 15 && g <= 45 ? "good" : w <= 35 && g <= 65 ? "fair" : "poor", txt:`${Math.round(w)} km/h, gusts ${Math.round(g)}`}];
  },
  warm(c, a){
    const t = Math.max(...span(c.H, "temperature_2m", c.d0, c.d0 + 23));   // the day's top, even if it has passed
    return [{label:`${a.ideal.temp}°C or hotter`, r: Math.round(t) >= a.ideal.temp ? "good" : t >= a.ideal.temp - 2 ? "fair" : "poor", txt:`top of ${Math.round(t)}°C`}];
  },
  snowed(c){
    const v = total(c.H, "snowfall", c.s - 168, c.s);
    return [{label:"Fresh snow in the last week", r:grade(-v, -5, -2), txt: v < 0.05 ? "none" : v.toFixed(0) + " cm"}];
  },
  wintry(c){
    const month = +c.H.time[c.d0].slice(5, 7);
    if(month >= 10 || month <= 4) return [];   // October to April: a fine summer day is good without snow or ice
    const t = avg(span(c.H, "temperature_2m", c.s - 72, c.s));
    return [{label:"Cold enough for snow and ice", r:grade(t, 0, 3), txt:`average ${t.toFixed(0)}°C over 3 days`.replace("-0°", "0°")}];
  },
  frozen(c){
    const v = span(c.H, "temperature_2m", c.s - 168, c.s), f = v.filter(t => t < 0).length / v.length;
    return [{label:"Below freezing for the past week", r:grade(-f, -0.9, -0.7), txt:`${Math.round(f * 100)}% of the time`}];
  },
  seabreeze(c){
    const s = c.today ? Math.max(c.d0 + 18, c.now) : c.d0 + 18, e = Math.max(c.d0 + 30, s + 1);   // 6 pm to 6 am
    const w = span(c.H, "wind_speed_10m", s, e), d = span(c.H, "wind_direction_10m", s, e);
    const north = i => angle(d[i], 0) <= 67.5, ok = w.filter((x, i) => north(i) || x <= 10).length / w.length;
    const n = w.filter((x, i) => north(i)).length / w.length, m = Math.round(w.length / 2);
    return [{label:`${windWord([...w].sort((x, y) => x - y)[Math.floor(w.length * 0.8)])}, ${n >= 0.5 ? "mostly northerly" : `mostly from the ${compass(d[m])}`}, 6 pm to 6 am`, r:grade(-ok, -0.85, -0.6),
      txt:`${Math.round(Math.min(...w))} to ${Math.round(Math.max(...w))} km/h`}];
  },
  river(c, a){
    if(!c.today) return [{label:"River level", r:null, txt:"no forecast, check on the day"}];
    const x = c.river(a.ideal.gauge), t = x.g && x.g.bands;
    if(!t || x.level == null || c.stale(x.time)) return [{label:"River level", r:null, txt:"no recent reading"}];
    const L = x.level, w = L < t[0] ? "stay home" : L < t[1] ? "low" : L < t[2] ? "good" : t[3] == null || L < t[3] ? "high" : "flood";
    return [{label:`River level (good is ${t[1]} to ${t[2]} m)`, r: w === "good" ? "good" : w === "low" ? "fair" : "poor", txt:`${L.toFixed(2)} m, ${w}`}];
  },
  steady(c, a){
    const x = c.today ? c.river(a.ideal.gauge) : null;
    if(!x) return [{label:"Steady river", r:null, txt:"no forecast, check on the day"}];
    const h = x.history || [], last = h[h.length - 1], old = last && h.filter(p => new Date(p[0]) <= new Date(new Date(last[0]) - 24 * 36e5)).pop();
    if(!old || c.stale(x.time)) return [{label:"Steady river", r:null, txt:"no recent reading"}];
    const d = last[1] - old[1];
    return [{label:`Steady river (${x.g.gauge}, nearest gauge)`, r:grade(Math.abs(d), 0.05, 0.15), txt: Math.abs(d) < 0.02 ? "steady" : `${d > 0 ? "up" : "down"} ${Math.abs(d).toFixed(2)} m in 24 h`}];
  },
};

// Rain and temperature labels for the next 24 hours, for hiking, climbing, canyoning and winter climbing. Counted from now, whichever
// day is picked. It's information only: the rating uses the rules above.
const wantsRain = a => ["hike", "climb", "canyon"].includes(a.type) || a.icon === "ice-climb";
function rainNext24(H, now){
  const v = total(H, "precipitation", now, now + 24), snow = total(H, "snowfall", now, now + 24);
  const t = span(H, "temperature_2m", now, now + 24), deg = x => Math.round(x) || 0;   // || 0 turns -0 into 0
  return {r:grade(v, 0.2, 1), txt:mm(v) + (snow >= 0.5 ? `, including ${snow.toFixed(0)} cm of snow` : ""), temp:`${deg(Math.min(...t))}° to ${deg(Math.max(...t))}°C`};
}
const rainLabel = a => a.rain24 ? `<span class="rain24">${dot(a.rain24.r, 9)}Rain in the next 24 h: <b>${a.rain24.txt}</b></span> <span class="rain24">Temperature: <b>${a.rain24.temp}</b></span>` : "";

// [{date, r, checks}] for today and the next seven days. r is null when nothing could be checked.
async function conditions(a){
  const rules = a.ideal.rules, wantsRiver = rules.includes("river") || rules.includes("steady");
  const [all, river] = await Promise.all([condData(), wantsRiver ? riverData().catch(() => () => ({})) : null]);
  const H = all.get(a.id), base = CPAST * 24, now = base + Math.floor(melbHour());
  const stale = t => !t || (Date.now() - new Date(t)) > 24 * 36e5;
  a.rain24 = wantsRain(a) ? rainNext24(H, now) : null;
  return [...Array(CDAYS)].map((_, d) => {
    const d0 = base + d * 24, today = d === 0, e0 = d0 + 18;
    const s = today ? Math.max(d0 + 8, now) : d0 + 8, c = {H, d0, today, now, s, e:Math.max(e0, s + 1), river, stale};
    const checks = rules.flatMap(k => RULES[k](c, a).map(x => ({...x, k}))), rated = checks.filter(x => x.r);
    return {date:H.time[d0].slice(0, 10), checks, r: rated.length ? rated.reduce((w, x) => CRANK[x.r] > CRANK[w] ? x.r : w, "good") : null};
  });
}
const condDay = (x, i) => i === 0 ? "today" : new Date(x.date + "T12:00").toLocaleDateString("en-AU", {weekday:"long"});

// ---------- 2-day look ahead ----------
// Two days in a row rate as the worse of the two. Shows the next 2 days, the weekend, and the first good pair.
const HELD = {dry:"rain", clear:"cloud or storms", calm:"wind", warm:"too cool", snowed:"no fresh snow", wintry:"not cold enough", frozen:"not cold enough", seabreeze:"wind", river:"river level", steady:"river changing"};
const dayShort = d => new Date(d + "T12:00").toLocaleDateString("en-AU", {weekday:"short", day:"numeric"});
function pairOf(days, i){
  const p = days.slice(i, i + 2); if(p.length < 2 || p.some(x => !x.r)) return {r:null, days:p};
  const r = p.reduce((w, x) => CRANK[x.r] > CRANK[w] ? x.r : w, "good");
  const why = r === "good" ? [] : [...new Set(p.flatMap(x => (x.checks || []).filter(k => k.r === r).map(k => HELD[k.k])))];
  return {r, why, days:p};
}
function twoDays(days){
  const sat = days.findIndex(x => new Date(x.date + "T12:00").getDay() === 6);
  const good = days.findIndex((_, i) => pairOf(days, i).r === "good");
  return {next:pairOf(days, 0), weekend: sat >= 0 ? pairOf(days, sat) : {r:null, days:[]}, best: good >= 0 ? pairOf(days, good) : null};
}
function lookAhead(days){
  const t = twoDays(days), known = days.some((_, i) => pairOf(days, i).r);
  const dates = p => p.days.length === 2 ? `${dayShort(p.days[0].date)} – ${dayShort(p.days[1].date)}` : "";
  const row = (name, p) => `<li>${dot(p.r, 12)}<span>${name}<div class="meta">${dates(p)}${p.why && p.why.length ? " · " + p.why.join(", ") : ""}</div></span><b>${p.r ? CLBL[p.r] : "Can't forecast"}</b></li>`;
  return `<div class="card"><h4>Ideal conditions: 2-day look ahead</h4><ul class="checks">${row("Next 2 days", t.next)}${row("Weekend", t.weekend)}</ul>
    <p class="meta" style="margin-top:6px">${!known ? "The river level can only be rated today, so check again closer to the day."
      : t.best ? `First good 2 days: <b>${dates(t.best)}</b>. Both days need to be good.`
      : `No 2 good days in a row up to ${dayShort(days[days.length - 1].date)}.`}${known ? " Days further ahead are less certain." : ""}</p></div>`;
}

// Shows the rating in `el`: a verdict, a button per day, and each check for the day picked.
async function showConditions(a, el, current){
  const days = await conditions(a); if(!current()) return;
  let pick = 0;
  const draw = () => {
    const x = days[pick], show = days.slice(0, CSHOW), good = show.map((y, i) => y.r === "good" ? condDay(y, i) : null).filter(Boolean);
    el.innerHTML = `<div class="card"><div class="verdict">${dot(x.r, 18)}<div><b>${x.r ? CLBL[x.r] : "Can't rate"} ${condDay(x, pick).replace(/^(?!today)/, "on ")}</b>
        <div class="meta">${good.length ? "Good: " + good.join(", ") : show.every(y => y.r) ? "No good day in the next 4 days" : "Later days can't be forecast"}</div></div></div>
      ${a.rain24 ? `<div style="margin-top:9px">${rainLabel(a)}</div>` : ""}
      <div class="cdays" role="group" aria-label="Day">${show.map((y, i) => `<button type="button" data-d="${i}" aria-pressed="${i === pick}">${dot(y.r, 9)}${wxDay(y.date, i)}</button>`).join("")}</div>
      <ul class="checks">${x.checks.map(k => `<li>${dot(k.r, 10)}<span>${esc(k.label)}</span><b>${esc(k.txt)}</b></li>`).join("")}</ul></div>
      ${lookAhead(days)}
      <div class="card"><h4>Ideal conditions</h4><p>${esc(a.ideal.text)}</p>${a.ideal.how ? `<p class="meta" style="margin-top:5px">${esc(a.ideal.how)}</p>` : ""}</div>`;
    el.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { pick = +b.dataset.d; draw(); });
  };
  draw();
}
