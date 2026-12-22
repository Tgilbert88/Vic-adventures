// Fire danger button for the maps (Leaflet or MapLibre), used by every tab.
// The button is coloured by today's fire danger rating where the middle of the map is. Tap it for that fire
// district's rating for the next few days and any Total Fire Ban; the card follows the map as you move it.
// Data: fire.json (CFA / Bureau of Meteorology forecast, copied every 30 minutes by a GitHub Action) and
// fire-districts.geojson (Bureau of Meteorology fire weather district borders), both at the site root.
(function () {
  const BASE = new URL(".", document.currentScript.src).href;
  const CFA = "https://www.cfa.vic.gov.au/warnings-restrictions/total-fire-bans-and-ratings";
  const COL = { NONE: "#d9d9d2", MODERATE: "#64bf30", HIGH: "#fedd3a", EXTREME: "#f78100", CATASTROPHIC: "#ad0909" };
  const INK = { NONE: "#333", MODERATE: "#fff", HIGH: "#222", EXTREME: "#fff", CATASTROPHIC: "#fff" };
  const SAY = { NONE: "No rating", MODERATE: "Moderate", HIGH: "High", EXTREME: "Extreme", CATASTROPHIC: "Catastrophic" };
  const MEANS = { NONE: "No rating issued.", MODERATE: "Plan and prepare.", HIGH: "Be ready to act.", EXTREME: "Take action now to protect life and property.", CATASTROPHIC: "For your survival, leave bushfire risk areas." };
  const css = `
.fire-btn{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;cursor:pointer;position:relative;
  background:#fff;color:#b3401b;border:2px solid rgba(0,0,0,.2);border-radius:6px;background-clip:padding-box}
.fire-btn svg{width:19px;height:19px}
.fire-btn b{position:absolute;right:-4px;bottom:-4px;width:13px;height:13px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25)}
.fire-btn[aria-expanded="true"]{background:#b3401b;color:#fff;border-color:#b3401b}
.fire-card{position:fixed;z-index:5000;width:min(300px,calc(100% - 20px));background:#fff;color:#1d2b33;border-radius:12px;
  box-shadow:0 6px 22px rgba(0,0,0,.28);padding:12px 13px 11px;font:14px/1.35 "Nunito","Segoe UI",system-ui,sans-serif}
.fire-card[hidden]{display:none}
.fire-card h4{margin:0 26px 2px 0;font-size:15px;font-weight:900}
.fire-card .sub{font-size:12px;color:#5f6d75}
.fire-card .x{position:absolute;top:6px;right:6px;width:28px;height:28px;border:0;background:none;font-size:20px;line-height:1;cursor:pointer;color:#5f6d75}
.fire-card .now{display:flex;gap:10px;align-items:center;margin:9px 0 6px}
.fire-card .badge{font:900 12px/1 "Nunito",system-ui,sans-serif;letter-spacing:.05em;text-transform:uppercase;padding:7px 9px;border-radius:6px;white-space:nowrap}
.fire-card .days{display:grid;grid-template-columns:repeat(auto-fit,minmax(52px,1fr));gap:4px;margin-top:4px}
.fire-card .days div{text-align:center;font-size:11px;font-weight:800;color:#5f6d75}
.fire-card .days span{display:block;margin-top:3px;padding:4px 2px;border-radius:5px;font-size:10px;letter-spacing:.03em;text-transform:uppercase}
.fire-card .tfb{margin-top:8px;padding:7px 9px;border-radius:7px;background:#ad0909;color:#fff;font-weight:800;font-size:13px}
.fire-card a{color:#1d5f7a;font-weight:700}
.fire-card .foot{margin-top:8px;font-size:12px;color:#5f6d75}`;
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5 1-1 1-3 0-9z"/></svg>';

  let dataP = null;
  const load = () => dataP || (dataP = Promise.all([
    fetch(BASE + "fire.json?v=" + Math.floor(Date.now() / 6e5)).then(r => r.ok ? r.json() : Promise.reject(r.status)),
    fetch(BASE + "fire-districts.geojson").then(r => r.ok ? r.json() : Promise.reject(r.status)),
  ]).then(([fire, gj]) => {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Melbourne" }).format(new Date());
    fire.days = (fire.days || []).filter(d => d.date >= today);
    return { fire, gj };
  }).catch(e => { dataP = null; throw e; }));

  // Which fire district a point is in (polygons may sit inside geometry collections).
  const inRing = (x, y, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const inGeom = (x, y, g) => !g ? false
    : g.type === "Polygon" ? inRing(x, y, g.coordinates[0]) && !g.coordinates.slice(1).some(h => inRing(x, y, h))
    : g.type === "MultiPolygon" ? g.coordinates.some(p => inGeom(x, y, { type: "Polygon", coordinates: p }))
    : g.type === "GeometryCollection" ? g.geometries.some(q => inGeom(x, y, q)) : false;
  const districtAt = (gj, lat, lon) => (gj.features.find(f => inGeom(lon, lat, f.geometry)) || {}).properties?.DIST_NAME || null;
  // Over the sea or a bay: the nearest district within about 50 km (so the coast and Port Phillip still get a rating).
  const rings = g => !g ? [] : g.type === "Polygon" ? g.coordinates : g.type === "MultiPolygon" ? g.coordinates.flat()
    : g.type === "GeometryCollection" ? g.geometries.flatMap(rings) : [];
  function nearestDistrict(gj, lat, lon) {
    const k = Math.cos(lat * Math.PI / 180); let best = null, bd = 0.45;
    for (const f of gj.features) for (const ring of rings(f.geometry)) for (let i = 1; i < ring.length; i++) {
      const ax = (ring[i-1][0] - lon) * k, ay = ring[i-1][1] - lat, bx = (ring[i][0] - lon) * k, by = ring[i][1] - lat;
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0;
      const d = Math.hypot(ax + t * dx, ay + t * dy);
      if (d < bd) { bd = d; best = f.properties.DIST_NAME; }
    }
    return best;
  }
  const lvl = r => { r = String(r || "").toUpperCase(); return COL[r] ? r : "NONE"; };
  const dayName = (iso, i) => i === 0 ? "Today" : new Date(iso + "T12:00").toLocaleDateString("en-AU", { weekday: "short" });

  window.addFireControl = function (map, opts = {}) {
    if (!document.getElementById("fire-css")) { const s = document.createElement("style"); s.id = "fire-css"; s.textContent = css; document.head.appendChild(s); }
    const isGL = typeof map.getCanvas === "function";
    const box = map.getContainer();
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "fire-btn"; btn.innerHTML = ICON + "<b hidden></b>";
    btn.title = "Fire danger here"; btn.setAttribute("aria-label", "Fire danger for the area on the map"); btn.setAttribute("aria-expanded", "false");
    const card = document.createElement("div");
    card.className = "fire-card"; card.hidden = true; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "Fire danger");
    document.body.appendChild(card);   // on top of everything, including the app's floating buttons
    ["click", "dblclick", "mousedown", "touchstart", "wheel", "pointerdown"].forEach(ev => card.addEventListener(ev, e => e.stopPropagation()));

    // Put the button with the map's other buttons.
    if (isGL) {
      map.addControl({ onAdd() { const d = document.createElement("div"); d.className = "maplibregl-ctrl maplibregl-ctrl-group"; d.style.border = "0"; d.appendChild(btn); return d; }, onRemove() {} }, opts.position || "top-right");
    } else {
      const C = L.Control.extend({ onAdd() { const d = L.DomUtil.create("div", "leaflet-control"); d.appendChild(btn); L.DomEvent.disableClickPropagation(d); return d; } });
      new C({ position: opts.position || "topright" }).addTo(map);
    }

    // Open the card just below the button, on whichever side of the screen the button is.
    // The middle of the part of the map you can see (a bottom panel may cover the rest).
    const viewCentre = () => {
      const r = box.getBoundingClientRect(); let bottom = r.bottom;
      const sh = document.querySelector("section.sheet");
      if (sh) { const t = sh.getBoundingClientRect().top; if (t > r.top + 80 && t < bottom) bottom = t; }
      const x = r.width / 2, y = (bottom - r.top) / 2;
      return isGL ? map.unproject([x, y]) : map.containerPointToLatLng([x, y]);
    };
    const place = () => { const r = btn.getBoundingClientRect(), W = document.documentElement.clientWidth;
      card.style.top = Math.round(r.bottom + 8) + "px";
      const fromLeft = r.left < W / 2;
      card.style.left = fromLeft ? Math.round(Math.max(10, r.left)) + "px" : "auto";
      card.style.right = fromLeft ? "auto" : Math.round(Math.max(10, W - r.right)) + "px"; };

    async function update() {
      let D;
      try { D = await load(); } catch (e) {
        btn.querySelector("b").hidden = true;
        if (!card.hidden) card.innerHTML = `<button type="button" class="x" aria-label="Close">×</button><h4>Fire danger</h4><p class="sub">Ratings aren't available right now. Check <a href="${CFA}" target="_blank" rel="noopener">CFA</a>.</p>`;
        wireClose(); return;
      }
      const c = viewCentre(), inside = districtAt(D.gj, c.lat, c.lng), name = inside || nearestDistrict(D.gj, c.lat, c.lng), days = D.fire.days;
      const d0 = days[0], r0 = name && d0 ? lvl(d0.ratings[name]) : null, ban0 = name && d0 && d0.totalFireBan && d0.totalFireBan[name];
      const dotEl = btn.querySelector("b");
      dotEl.hidden = !r0; if (r0) dotEl.style.background = ban0 ? COL.CATASTROPHIC : COL[r0];
      btn.title = name && r0 ? `Fire danger: ${SAY[r0]}${ban0 ? ", Total Fire Ban" : ""} (${name})` : "Fire danger here";
      if (card.hidden) return;
      if (!name) { card.innerHTML = `<button type="button" class="x" aria-label="Close">×</button><h4>Fire danger</h4><p class="sub">The middle of the map is outside Victoria's fire districts. Move the map over Victoria.</p>`; wireClose(); return; }
      if (!d0) { card.innerHTML = `<button type="button" class="x" aria-label="Close">×</button><h4>${name} district</h4><p class="sub">No forecast available just now. Check <a href="${CFA}" target="_blank" rel="noopener">CFA</a>.</p>`; wireClose(); return; }
      const bans = days.map((d, i) => d.totalFireBan && d.totalFireBan[name] ? dayName(d.date, i) : null).filter(Boolean);
      card.innerHTML = `<button type="button" class="x" aria-label="Close">×</button>
        <h4>Fire danger: ${name}</h4><div class="sub">${inside ? "For the middle of the map." : "The middle of the map is just outside the fire districts (over water or across the border), so this is the nearest one."} Move the map to check another area.</div>
        <div class="now"><span class="badge" style="background:${COL[r0]};color:${INK[r0]}">${SAY[r0]}</span><span>${MEANS[r0]}</span></div>
        ${bans.length ? `<div class="tfb">Total Fire Ban: ${bans.join(", ")}. No campfires or other fires in the open.</div>` : ""}
        <div class="days">${days.map((d, i) => { const r = lvl(d.ratings[name]); return `<div>${dayName(d.date, i)}<span style="background:${COL[r]};color:${INK[r]}">${r === "NONE" ? "–" : SAY[r]}</span></div>`; }).join("")}</div>
        <div class="foot">CFA / Bureau of Meteorology forecast${d0.issued ? ", issued " + d0.issued.replace(/^\w+, /, "").replace(/ (\d\d:\d\d) [AP]M$/, " $1") : ""}. <a href="${CFA}" target="_blank" rel="noopener">CFA ratings and bans</a></div>`;
      wireClose();
    }
    function wireClose() { const x = card.querySelector(".x"); if (x) x.onclick = () => { card.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus(); }; }
    btn.addEventListener("click", e => {
      e.preventDefault(); e.stopPropagation();
      card.hidden = !card.hidden; btn.setAttribute("aria-expanded", String(!card.hidden));
      if (!card.hidden) { place(); card.innerHTML = '<p class="sub" style="margin:0">Loading fire danger…</p>'; update(); }
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !card.hidden) { card.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
    map.on("moveend", update);
    window.addEventListener("resize", () => { if (!card.hidden) place(); });
    update();
    return { update };
  };
})();
