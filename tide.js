// Tide helpers shared by the snorkelling and surfing tabs.
// z = modelled hourly sea level (m) starting at midnight today; times are hours since then (e.g. 27.5 = 3:30 am tomorrow).
"use strict";
// High and low tides. The model is hourly, so each turn is placed between hours by fitting a curve through three points.
function tideTurns(z){
  const out = [];
  for(let i = 1; z && i < z.length - 1; i++){
    const a = z[i-1], b = z[i], c = z[i+1];
    if(a == null || b == null || c == null) continue;
    const high = b > a && b >= c, low = b < a && b <= c;
    if(high || low) out.push({t: i + (a - c) / (2 * (a - 2*b + c)), v: b, high});
  }
  return out;
}
// "3:20pm", to the nearest 10 minutes (the model isn't more exact than that).
function tideClock(t){
  const m = Math.round(t * 6) * 10, h = Math.floor(m / 60) % 24, mm = m % 60;
  return `${h % 12 || 12}${mm ? ":" + String(mm).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`;
}
// The next high or low tide after hour h, e.g. {next:"High tide at 3:20pm", sub:"Incoming tide, about 2 h to go"}.
function nextTide(z, h, dates){
  const n = tideTurns(z).find(x => x.t > h);
  if(!n) return null;
  const mins = Math.max(10, Math.round((n.t - h) * 6) * 10), H = Math.floor(mins / 60), M = mins % 60;
  const day = Math.floor(Math.round(n.t * 6) / 144);   // same rounding as the clock, so 11:58pm reads as 12am the next day
  let when = "";
  if(day !== Math.floor(h / 24)){
    const d = new Date(dates[0] + "T12:00"); d.setDate(d.getDate() + day);
    when = " " + d.toLocaleDateString("en-AU", {weekday: "short"});
  }
  return {next: `${n.high ? "High" : "Low"} tide at ${tideClock(n.t)}${when}`,
    sub: `${n.high ? "Incoming" : "Outgoing"} tide, about ${[H ? H + " h" : "", M ? M + " min" : ""].filter(Boolean).join(" ")} to go`};
}
