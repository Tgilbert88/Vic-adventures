// "Locate me" button for the Leaflet maps (camping and snorkelling).
// Tap once: find your position, fly there and keep the blue dot updated as you move. Tap again: stop.
// Browsers only share location on secure pages (https, or localhost) and after you allow it.
(function () {
  const css = `
.locate-btn{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;cursor:pointer;
  background:#fff;color:#1f2a22;border:2px solid rgba(0,0,0,.2);border-radius:6px;background-clip:padding-box;
  font:600 13px/1 "Source Sans 3","Segoe UI",system-ui,sans-serif}
.locate-btn svg{width:18px;height:18px;color:#1a73e8}
.locate-btn[aria-pressed="true"]{background:#1a73e8;color:#fff;border-color:#1a73e8}
.locate-btn[aria-pressed="true"] svg{color:#fff}
.locate-btn[aria-busy="true"] svg{animation:locate-spin 1s linear infinite}
@keyframes locate-spin{to{transform:rotate(360deg)}}
.locate-me{position:relative;width:18px;height:18px}
.locate-me i{position:absolute;inset:2px;border-radius:50%;background:#1a73e8;box-shadow:0 0 0 3px #fff,0 1px 6px rgba(0,0,0,.45)}
.locate-me b{position:absolute;inset:-6px;border-radius:50%;background:rgba(26,115,232,.35);animation:locate-pulse 2s ease-out infinite}
@keyframes locate-pulse{from{transform:scale(.5);opacity:1}to{transform:scale(1.6);opacity:0}}
.locate-toast{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);z-index:1000;max-width:min(360px,90%);
  background:#1f2a22;color:#fff;padding:10px 14px;border-radius:8px;font:14px/1.35 "Source Sans 3","Segoe UI",system-ui,sans-serif;
  box-shadow:0 4px 14px rgba(0,0,0,.3)}
@media (prefers-reduced-motion:reduce){.locate-me b,.locate-btn[aria-busy="true"] svg{animation:none}}`;
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/></svg>';

  window.addLocateControl = function (map, opts = {}) {
    if (!document.getElementById('locate-css')) {
      const s = document.createElement('style'); s.id = 'locate-css'; s.textContent = css; document.head.appendChild(s);
    }
    let watchId = null, dot = null, ring = null, first = true, toastTimer = null, btn = null;

    const toast = msg => {
      const box = map.getContainer();
      let t = box.querySelector('.locate-toast');
      if (!t) { t = document.createElement('div'); t.className = 'locate-toast'; t.setAttribute('role', 'status'); box.appendChild(t); }
      t.textContent = msg; t.hidden = false;
      clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 6000);
    };
    const stop = () => {
      if (watchId != null) navigator.geolocation.clearWatch(watchId);
      watchId = null; first = true;
      if (dot) { dot.remove(); ring.remove(); dot = ring = null; }
      btn.setAttribute('aria-pressed', 'false'); btn.removeAttribute('aria-busy');
    };
    const onFix = pos => {
      const ll = [pos.coords.latitude, pos.coords.longitude], acc = Math.round(pos.coords.accuracy);
      btn.removeAttribute('aria-busy');
      if (!dot) {
        ring = L.circle(ll, { radius: acc, color: '#1a73e8', weight: 1, fillColor: '#1a73e8', fillOpacity: 0.12, interactive: false }).addTo(map);
        dot = L.marker(ll, { keyboard: false, zIndexOffset: 1000,
          icon: L.divIcon({ className: '', iconSize: [18, 18], iconAnchor: [9, 9], html: '<div class="locate-me"><b></b><i></i></div>' }) })
          .bindTooltip('You are here', { direction: 'top', offset: [0, -10] }).addTo(map);
      } else { dot.setLatLng(ll); ring.setLatLng(ll).setRadius(acc); }
      dot.setTooltipContent(`You are here (within ${acc >= 1000 ? (acc / 1000).toFixed(1) + ' km' : acc + ' m'})`);
      if (first) {
        first = false;
        if (opts.fly !== false) map.flyTo(ll, Math.max(map.getZoom(), opts.zoom || 11), { duration: 1.2 });
        if (opts.onLocate) opts.onLocate(L.latLng(ll), acc);   // lets an app react to the first fix
      }
    };
    const onError = err => {
      const msg = err.code === 1
        ? 'Location is blocked. Allow location for this site in your browser settings (on iPhone: Settings → Privacy → Location Services → Safari Websites), then try again.'
        : err.code === 3 ? 'Couldn\'t get your location in time. Try again, ideally outdoors or with Wi-Fi on.'
        : 'Your location isn\'t available right now.';
      toast(msg); stop();
    };
    const start = () => {
      if (!('geolocation' in navigator)) return toast('This browser can\'t share your location.');
      if (!window.isSecureContext) return toast('Location only works on the secure (https) version of this site.');
      btn.setAttribute('aria-pressed', 'true'); btn.setAttribute('aria-busy', 'true');
      watchId = navigator.geolocation.watchPosition(onFix, onError, { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 });
    };

    const Ctl = L.Control.extend({
      options: { position: opts.position || 'topleft' },
      onAdd() {
        btn = L.DomUtil.create('button', 'locate-btn');
        btn.type = 'button';
        btn.innerHTML = ICON;
        btn.setAttribute('aria-label', 'Locate me');
        btn.title = 'Show where you are on the map';
        btn.setAttribute('aria-pressed', 'false');
        L.DomEvent.disableClickPropagation(btn);
        L.DomEvent.on(btn, 'click', () => (watchId != null ? stop() : start()));
        return btn;
      },
    });
    new Ctl().addTo(map);
    // Handle so a page can start locating from its own button too.
    return { locate: () => { if (watchId == null) start(); }, stop: () => { if (watchId != null) stop(); } };
  };
})();
