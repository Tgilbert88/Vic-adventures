"use strict";
// Bottom sheet for the full-screen map tabs: drag or tap the handle to switch between small, half and full height.
// Taken from the Wildlife tab. Needs #sheet, #grab, #head, #tabs (optional), #scroll and .fab on the page.
const SIZES = ["sheet-min", "", "sheet-full"];
let size = 1;
function setSize(i){ size = Math.max(0, Math.min(2, i)); document.body.classList.remove("sheet-min", "sheet-full"); if(SIZES[size]) document.body.classList.add(SIZES[size]); }
(() => {
  const sheet = document.getElementById("sheet"), fab = document.querySelector(".fab");
  const zone = ["grab", "head", "tabs"].map(id => document.getElementById(id)).filter(Boolean);
  let y0 = null, h0 = 0, t0 = 0, dragging = false, pid = null;
  const heights = () => [118, innerHeight * 0.46, innerHeight - 70];
  const down = e => {
    if(innerWidth >= 820 || e.button > 0) return;
    y0 = e.clientY; h0 = sheet.offsetHeight; t0 = performance.now(); dragging = false; pid = e.pointerId;
  };
  const move = e => {
    if(y0 == null || e.pointerId !== pid) return;
    const dy = e.clientY - y0;
    if(!dragging){
      if(Math.abs(dy) < 8) return;
      dragging = true; try { e.target.setPointerCapture(pid); } catch(err) {}
      sheet.style.transition = fab.style.transition = "none";
    }
    const [lo, , hi] = heights(), h = Math.max(lo, Math.min(hi, h0 - dy));
    sheet.style.height = h + "px"; fab.style.bottom = (h + 14) + "px";
    fab.style.opacity = h > innerHeight * 0.75 ? "0" : "";
  };
  const up = e => {
    if(y0 == null || e.pointerId !== pid) return;
    const dy = e.clientY - y0, fast = Math.abs(dy) / (performance.now() - t0) > 0.5; y0 = null;
    if(!dragging && Math.abs(dy) >= 8){ setSize(size + (dy < 0 ? 1 : -1)); return; }   // a swipe with no move events in between
    if(!dragging){ if(e.currentTarget.id === "grab") setSize(size === 2 ? 1 : size + 1); return; }
    const h = sheet.offsetHeight, hs = heights();
    let i = fast ? size + (dy < 0 ? 1 : -1) : hs.map((x, k) => [Math.abs(x - h), k]).sort((a, b) => a[0] - b[0])[0][1];
    sheet.style.transition = fab.style.transition = sheet.style.height = fab.style.bottom = fab.style.opacity = "";
    setSize(i);
    // Swallow the click that would otherwise follow a drag that ended on a tab button.
    const stop = ev => { ev.stopPropagation(); ev.preventDefault(); };
    addEventListener("click", stop, {capture:true, once:true}); setTimeout(() => removeEventListener("click", stop, {capture:true}), 50);
  };
  zone.forEach(z => { z.addEventListener("pointerdown", down); z.addEventListener("pointermove", move); z.addEventListener("pointerup", up); z.addEventListener("pointercancel", up); });
  // Scrolling the list up from the half-size panel opens it to full size, so more of the list fits on screen.
  document.getElementById("scroll").addEventListener("scroll", e => { if(size === 1 && innerWidth < 820 && e.target.scrollTop > 40) setSize(2); }, {passive:true});
})();
