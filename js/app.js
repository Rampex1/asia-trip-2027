(() => {
'use strict';
const T = window.TRIP, GEO = window.GEO || {}, CR = window.CREDITS || {};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem('trip27-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('trip27-' + k, JSON.stringify(v)); } catch (e) {} }
};
const money = n => '$' + Math.round(n).toLocaleString('en-CA');

/* ---------- dates ---------- */
const [Y, M, D0] = T.start.split('-').map(Number);
const dayDate = i => new Date(Y, M - 1, D0 + i);
const fmt = (d, o) => d.toLocaleDateString('en-CA', o);
const short = d => fmt(d, { day: 'numeric', month: 'short' });
const long = d => fmt(d, { weekday: 'short', day: 'numeric', month: 'short' });
const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const tIdx = Math.round((today - new Date(Y, M - 1, D0)) / 864e5);

/* ---------- data prep ---------- */
const S = T.stops, D = T.days, P = T.places;
const SK = Object.fromEntries(S.map(s => [s.k, s]));
const ll = id => GEO[id] || P[id].ll;
let ni = 1;
S.forEach(s => { s.in = dayDate(ni); s.out = dayDate(ni + s.nt); ni += s.nt; s.days = []; });
D.forEach((d, i) => {
  d.i = i; d.pl = []; d.num = {}; let n = 0;
  d.p.forEach(r => { if (r[2] && !d.pl.includes(r[2])) { d.pl.push(r[2]); d.num[r[2]] = P[r[2]].h ? 'H' : String(++n); } });
  SK[d.s].days.push(d);
});
const CN = ['Shanghai', 'Zhangjiajie', 'Chongqing', 'Chengdu', 'Guilin', 'Yangshuo'];
const regionOf = id => { const c = P[id].c; return CN.includes(c) ? 'cn' : c === 'Seoul' ? 'kr' : c === 'Hong Kong' ? 'hk' : c === 'Montreal' ? 'ca' : 'jp'; };

function placeLinks(id) {
  const p = P[id], [lon, lat] = ll(id), r = regionOf(id);
  const g = `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.n + ', ' + p.c)}" target="_blank" rel="noopener">Google Maps</a>`;
  if (r === 'cn') return `<a href="https://uri.amap.com/marker?position=${lon},${lat}&name=${encodeURIComponent(p.n)}&coordinate=wgs84&callnative=1" target="_blank" rel="noopener">Amap</a>` + g;
  if (r === 'kr') return `<a href="https://map.naver.com/p/search/${encodeURIComponent(p.n)}" target="_blank" rel="noopener">Naver Map</a>` + g;
  return g;
}

/* ---------- header, intro ---------- */
$('count').innerHTML = tIdx < 0 ? `<b>${-tIdx}</b> days to go` : tIdx < D.length ? `Day <b>${tIdx + 1}</b> of ${D.length}` : 'Welcome home';
if (tIdx >= 0 && tIdx < D.length) {
  const d = D[tIdx], c = $('todaycard');
  c.hidden = false;
  c.innerHTML = `<span>Today, ${esc(long(today))}</span><b>Day ${tIdx + 1} in ${esc(SK[d.s].n)}: ${esc(d.t)}</b><a href="#d${tIdx + 1}">Open today's plan</a>`;
}

/* ---------- route ribbon ---------- */
$('ribbon').innerHTML = S.map(s => `<a href="#${s.k}" data-k="${s.k}">
  <div class="ph"><img src="img/s-${s.k}.jpg" alt="${esc(s.n)}" loading="lazy" decoding="async"><span class="g" lang="${s.l}">${esc(s.g)}</span><em>${s.nt} night${s.nt > 1 ? 's' : ''}</em></div>
  <div class="tx"><b>${esc(s.n)}</b><span>${short(s.in)} – ${short(s.out)}</span></div></a>`).join('');
$('nights').innerHTML = S.map(s => `<a href="#${s.k}" data-k="${s.k}" style="--n:${s.nt}" title="${esc(s.n)}, ${s.nt} nights" aria-label="${esc(s.n)}"></a>`).join('');
const rib = $('ribbon');
$('r-prev').onclick = () => rib.scrollBy({ left: -rib.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' });
$('r-next').onclick = () => rib.scrollBy({ left: rib.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' });

/* ---------- days ---------- */
function dayHTML(d) {
  const n = d.i + 1, s = SK[d.s];
  const rows = d.p.map(([tm, x, id]) => {
    if (!id) return `<li><time>${esc(tm)}</time><p>${esc(x)}</p></li>`;
    const h = P[id].h;
    return `<li class="pl" data-day="${d.i}" data-place="${id}" tabindex="0"><time>${esc(tm)}</time><div><p>${esc(x)}</p>
      <div class="pk"><span class="num${h ? ' h' : ''}">${d.num[id]}</span><span>${esc(P[id].n)}</span>${placeLinks(id)}</div></div></li>`;
  }).join('');
  const meta = [['Eat', d.e], ['Move', d.m], ['Tip', d.k]].filter(x => x[1]);
  const jpHk = ['jp', 'hk'].includes(regionOf(d.pl[0] || s.stay)) && d.pl.length > 2;
  let route = '';
  if (jpHk) {
    const nm = d.pl.map(id => encodeURIComponent(P[id].n + ', ' + P[id].c));
    route = `<a class="droute" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${nm[0]}&destination=${nm[nm.length - 1]}${nm.length > 2 ? '&waypoints=' + nm.slice(1, -1).join('%7C') : ''}">Open today's route in Google Maps →</a>`;
  }
  return `<article class="day${n - 1 === tIdx ? ' today' : ''}" id="d${n}" data-focus="day:${d.i}">
    <div class="dph"><img src="img/d${n}.jpg" alt="" loading="lazy" decoding="async">
      <div class="ov"><div class="dn"><b>Day ${n}</b>${esc(long(dayDate(d.i)))}</div><span class="spend">about ${money(d.c)}</span></div></div>
    <div class="dbody"><h3>${esc(d.t)}</h3><ol class="plan">${rows}</ol>
      ${meta.length ? `<dl class="meta">${meta.map(([a, b]) => `<div class="${a === 'Tip' ? 'tip' : ''}"><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}
      ${route}</div></article>`;
}
$('days').innerHTML = S.map(s => {
  const st = P[s.stay];
  return `<section class="stop" id="${s.k}">
    <div data-focus="stop:${s.k}">
      <div class="cover"><img src="img/s-${s.k}.jpg" alt="${esc(s.n)}" loading="lazy" decoding="async">
        <div class="ov"><span class="g" lang="${s.l}">${esc(s.g)}</span><div><h2>${esc(s.n)}</h2><span class="when">${short(s.in)} – ${short(s.out)} · ${s.nt} night${s.nt > 1 ? 's' : ''}</span></div></div></div>
      <div class="sbody"><p>${esc(s.why)}</p>
        <dl class="facts">
          <div><dt>Stay</dt><dd><a href="https://www.google.com/search?q=${encodeURIComponent(st.n + ' ' + st.c)}" target="_blank" rel="noopener">${esc(st.n)}</a></dd></div>
          <div><dt>About per night</dt><dd class="big">${money(s.rate)}</dd></div>
          <div><dt>Weather · ${s.wx.hi}° / ${s.wx.lo}°</dt><dd>${esc(s.wx.note)}</dd></div>
        </dl></div>
    </div>
    <div class="days">${s.days.map(dayHTML).join('')}</div></section>`;
}).join('');

/* ---------- map ---------- */
const HOME = T.home.ll, YVR = [-123.18, 49.19];
let map = null, ready = false, terrain = true, cur = 'all', touring = false;
const stopMk = {}; let dayMk = [], popup = null;
const empty = { type: 'FeatureCollection', features: [] };
const R = Math.PI / 180;

function unwrap(c) { for (let i = 1; i < c.length; i++) { while (c[i][0] - c[i - 1][0] > 180) c[i][0] -= 360; while (c[i][0] - c[i - 1][0] < -180) c[i][0] += 360; } return c; }
function gc(a, b, n) {
  const l1 = a[0] * R, p1 = a[1] * R, l2 = b[0] * R, p2 = b[1] * R;
  const d = 2 * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2);
    const y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2);
    const z = A * Math.sin(p1) + B * Math.sin(p2);
    out.push([Math.atan2(y, x) / R, Math.atan2(z, Math.hypot(x, y)) / R]);
  }
  return out;
}
function bend(a, b, k, n = 48) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], cx = mx - dy * k, cy = my + dx * k;
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]; });
}
const legs = T.legs.filter(l => l.f && l.t).map(l => {
  const a = l.f === 'home' ? HOME : SK[l.f].ll, b = l.t === 'home' ? HOME : SK[l.t].ll;
  let c;
  if (l.f === 'home') c = unwrap(gc(HOME, b, 120));
  else if (l.t === 'home') c = unwrap([...gc(a, YVR, 90), ...gc(YVR, HOME, 40).slice(1)]);
  else c = bend(a, b, l.mode === 'Flight' ? .2 : .07);
  return { m: l.mode, c };
});

const bnds = pts => pts.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(pts[0], pts[0]));
const pad = () => innerWidth < 1000 ? { top: 64, bottom: 60, left: 70, right: 80 } : { top: 90, bottom: 90, left: 110, right: 110 };
const label = t => { $('maplabel').textContent = t; };

function fly(opt, instant) { map.flyTo({ ...opt, duration: reduce || instant ? 0 : (opt.duration || 2400), essential: true, curve: 1.5 }); }
function flyPts(pts, pitch, bearing, instant, maxZoom = 15) {
  const c = map.cameraForBounds(bnds(pts), { padding: pad(), bearing, maxZoom });
  if (c) fly({ center: c.center, zoom: Math.min(maxZoom, c.zoom - (pitch ? .4 : 0)), bearing, pitch: terrain ? pitch : 0 }, instant);
}

function clearDay() {
  dayMk.forEach(m => m.remove()); dayMk = [];
  if (popup) popup.remove();
  if (ready) map.getSource('daypath').setData(empty);
}
function showDay(d) {
  clearDay();
  d.pl.forEach(id => {
    const el = document.createElement('div'), h = P[id].h;
    el.className = 'pinw'; el.dataset.id = id;
    el.innerHTML = `<div class="pin${h ? ' h' : ''}"><b>${d.num[id]}</b></div>`; el.title = P[id].n;
    el.addEventListener('click', e => { e.stopPropagation(); focusPlace(d.i, id); });
    dayMk.push(new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -4] }).setLngLat(ll(id)).addTo(map));
  });
  const pts = d.pl.filter(id => regionOf(id) !== 'ca').map(ll);
  map.getSource('daypath').setData(pts.length > 1 ? { type: 'Feature', geometry: { type: 'LineString', coordinates: pts } } : empty);
}
function markStops(k) {
  for (const [key, m] of Object.entries(stopMk)) { const el = m.getElement(); el.classList.toggle('dim', !!k && key !== k); el.classList.toggle('cur', key === k); }
}
function pinOn(id) { dayMk.forEach(m => { const el = m.getElement(); el.firstChild.classList.toggle('on', el.dataset.id === id); el.style.zIndex = el.dataset.id === id ? 5 : ''; }); }

function applyFocus(key, instant) {
  if (!ready) return;
  const [t, v] = key.split(':');
  $('mapwrap').classList.toggle('dayview', t === 'day');
  if (t === 'all') {
    clearDay(); markStops(null); label('The whole route');
    flyPts(S.map(s => s.ll), 0, 0, instant, 6);
  } else if (t === 'stop') {
    const s = SK[v]; clearDay(); markStops(v);
    label(`${s.n} · ${short(s.in)} – ${short(s.out)}`);
    fly({ center: s.ll, zoom: s.cam.zoom, pitch: terrain ? s.cam.pitch : 0, bearing: s.cam.bearing }, instant);
  } else if (t === 'day') {
    const d = D[+v], s = SK[d.s]; showDay(d); markStops(d.s);
    label(`Day ${d.i + 1} · ${d.t}`);
    if (d.i === 0) { fly({ center: [-175, 55], zoom: 1.4, pitch: 0, bearing: 0, duration: 3000 }, instant); return; }
    const pts = d.pl.map(ll);
    if (pts.length === 0) fly({ center: s.ll, zoom: s.cam.zoom, pitch: terrain ? s.cam.pitch : 0, bearing: s.cam.bearing }, instant);
    else if (pts.length === 1) fly({ center: pts[0], zoom: 14, pitch: terrain ? 60 : 0, bearing: s.cam.bearing }, instant);
    else flyPts(pts, 52, s.cam.bearing, instant);
  }
}
function focusPlace(di, id) {
  if (!ready) return;
  const key = 'day:' + di;
  if (cur !== key) { cur = key; $('mapwrap').classList.add('dayview'); showDay(D[di]); markStops(D[di].s); label(`Day ${di + 1} · ${D[di].t}`); }
  pinOn(id);
  fly({ center: ll(id), zoom: 15.6, pitch: terrain ? 62 : 0, bearing: map.getBearing() + 20, duration: 1800 });
  if (popup) popup.remove();
  popup = new maplibregl.Popup({ offset: 34, closeButton: false, maxWidth: '260px' }).setLngLat(ll(id))
    .setHTML(`<b>${esc(P[id].n)}</b><span>${esc(P[id].c)} · day ${di + 1}</span>`).addTo(map);
}

function setTerrain(on) {
  terrain = on; $('m-3d').setAttribute('aria-pressed', on);
  if (!ready) return;
  try { map.setTerrain(on ? { source: 'dem', exaggeration: 1.5 } : null); } catch (e) {}
  map.easeTo({ pitch: on ? Math.max(map.getPitch(), 50) : 0, duration: reduce ? 0 : 800 });
}

function drawRoute() {
  const total = legs.reduce((a, l) => a + l.c.length, 0), dur = reduce ? 0 : 3600; let t0 = null;
  const frame = ts => {
    t0 ??= ts;
    const f = dur ? Math.min(1, (ts - t0) / dur) : 1; let left = Math.floor((1 - (1 - f) ** 2) * total); const feats = [];
    for (const l of legs) { if (left < 2) break; const n = Math.min(l.c.length, left); feats.push({ type: 'Feature', properties: { m: l.m }, geometry: { type: 'LineString', coordinates: l.c.slice(0, n) } }); left -= n; }
    map.getSource('route').setData({ type: 'FeatureCollection', features: feats });
    if (f < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function initMap() {
  map = new maplibregl.Map({
    container: 'map', style: 'https://tiles.openfreemap.org/styles/dark',
    center: [150, 38], zoom: 1.6, maxPitch: 80, attributionControl: { compact: true }, fadeDuration: 150
  });
  map.on('error', e => console.warn('map:', e && e.error && e.error.message));
  map.on('style.load', () => { try { map.setProjection({ type: 'globe' }); } catch (e) {} });
  map.on('zoom', () => { const z = map.getZoom(), w = $('mapwrap'); w.classList.toggle('far', z < 6.5); w.classList.toggle('vfar', z < 3.3); });
  map.on('load', () => {
    for (const l of map.getStyle().layers) {
      try {
        if (l.type === 'background') map.setPaintProperty(l.id, 'background-color', '#241a17');
        else if (l.type === 'fill' && /water|ocean/.test(l.id)) map.setPaintProperty(l.id, 'fill-color', '#0a151c');
      } catch (e) {}
    }
    const dem = { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium', tileSize: 256, maxzoom: 13 };
    map.addSource('dem', dem); map.addSource('hs', dem);
    const sym = map.getStyle().layers.find(l => l.type === 'symbol');
    map.addLayer({ id: 'hills', type: 'hillshade', source: 'hs', paint: { 'hillshade-exaggeration': .6, 'hillshade-shadow-color': '#000000', 'hillshade-highlight-color': '#8a4a37', 'hillshade-accent-color': '#2b1a15' } }, sym && sym.id);
    try { map.setSky({ 'sky-color': '#16202b', 'horizon-color': '#3b1c15', 'fog-color': '#120d0c', 'sky-horizon-blend': .6, 'horizon-fog-blend': .6, 'fog-ground-blend': .5, 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, .8, 8, 0] }); } catch (e) {}
    map.addSource('route', { type: 'geojson', data: empty });
    map.addSource('daypath', { type: 'geojson', data: empty });
    const rail = ['==', ['get', 'm'], 'Train'], air = ['==', ['get', 'm'], 'Flight'];
    map.addLayer({ id: 'r-glow', type: 'line', source: 'route', filter: rail, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#f0492f', 'line-width': 12, 'line-opacity': .22, 'line-blur': 8 } });
    map.addLayer({ id: 'r-rail', type: 'line', source: 'route', filter: rail, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#f0492f', 'line-width': 3.5 } });
    map.addLayer({ id: 'r-air', type: 'line', source: 'route', filter: air, layout: { 'line-cap': 'round' }, paint: { 'line-color': '#ffe7de', 'line-width': 2, 'line-opacity': .85, 'line-dasharray': [1.2, 2.2] } });
    map.addLayer({ id: 'd-path', type: 'line', source: 'daypath', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffcf3f', 'line-width': 3, 'line-dasharray': [1, 1.8] } });
    S.forEach(s => {
      const el = document.createElement('div');
      const lf = ['ckg', 'ctu'].includes(s.k);
      el.className = 'mk' + (['hak', 'osa'].includes(s.k) ? ' minor' : '') + (lf ? ' lf' : '');
      el.innerHTML = `<i></i><span>${esc(s.n)}<small>${s.nt}n</small></span>`;
      el.addEventListener('click', e => { e.stopPropagation(); if (touring) return; document.getElementById(s.k).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
      stopMk[s.k] = new maplibregl.Marker({ element: el, anchor: lf ? 'right' : 'left', offset: [lf ? 7 : -7, 0] }).setLngLat(s.ll).addTo(map);
    });
    ready = true;
    setTerrain(terrain);
    drawRoute();
    setTimeout(() => applyFocus(cur, false), 300);
  });
}
try { if (typeof maplibregl === 'undefined') throw 0; initMap(); } catch (e) { $('mapfail').hidden = false; }

$('m-all').onclick = () => { cur = 'all'; applyFocus('all'); };
$('m-3d').onclick = () => setTerrain(!terrain);
$('m-big').onclick = () => {
  const on = document.body.classList.toggle('big');
  $('m-big').textContent = on ? 'Close' : 'Expand';
  if (map) setTimeout(() => map.resize(), 50);
};

/* scroll sync */
let wt = null;
const io = new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) {
    const k = e.target.dataset.focus;
    clearTimeout(wt);
    wt = setTimeout(() => {
      if (touring) return;
      document.querySelectorAll('.day.on').forEach(x => x.classList.remove('on'));
      const [t, v] = k.split(':');
      const sk = t === 'stop' ? v : t === 'day' ? D[+v].s : null;
      if (t === 'day') $('d' + (+v + 1)).classList.add('on');
      document.querySelectorAll('.nights a').forEach(a => a.classList.toggle('cur', a.dataset.k === sk));
      if (k !== cur) { cur = k; applyFocus(k); }
    }, 160);
  }
}, { rootMargin: '-48% 0px -48% 0px' });
document.querySelectorAll('[data-focus]').forEach(el => io.observe(el));

/* place rows */
$('days').addEventListener('click', e => {
  if (e.target.closest('a')) return;
  const li = e.target.closest('li.pl'); if (!li) return;
  focusPlace(+li.dataset.day, li.dataset.place);
  document.querySelectorAll('li.hot').forEach(x => x.classList.remove('hot')); li.classList.add('hot');
});
$('days').addEventListener('keydown', e => {
  const li = e.target.closest && e.target.closest('li.pl');
  if (li && (e.key === 'Enter' || e.key === ' ') && e.target === li) { e.preventDefault(); li.click(); }
});
$('days').addEventListener('mouseover', e => {
  const li = e.target.closest('li.pl');
  if (li && cur === 'day:' + li.dataset.day) pinOn(li.dataset.place);
});

/* ---------- tour ---------- */
const steps = [{ k: 'home' }, ...S.map(s => ({ k: s.k })), { k: 'end' }];
const HOLD = 5200;
let tStep = 0, tRun = 0, tTimer = null, tPaused = false;
$('tprog').innerHTML = steps.map(() => '<i><b></b></i>').join('');
function card(st) {
  if (st.k === 'home') return `<div class="ph"><img src="img/d1.jpg" alt=""></div><div class="tx"><span class="when">Day 1 · ${esc(long(dayDate(0)))}</span><h3>Montreal → Tokyo</h3><p>Nonstop over the top of the world, about 13h45. You land in Narita the next afternoon.</p></div>`;
  if (st.k === 'end') return `<div class="ph"><img src="img/d31.jpg" alt=""></div><div class="tx"><span class="when">Day 31 · ${esc(long(dayDate(30)))}</span><h3>Home to Montreal</h3><p>11 stops, 29 nights, 4 countries and a lot of dumplings. Hong Kong → Vancouver → Montreal, home the same day.</p><button class="go" type="button" data-go="top">Back to the guide →</button></div>`;
  const s = SK[st.k];
  return `<div class="ph"><img src="img/s-${s.k}.jpg" alt=""><span class="g" lang="${s.l}">${esc(s.g)}</span></div><div class="tx"><span class="when">${short(s.in)} – ${short(s.out)} · ${s.nt} night${s.nt > 1 ? 's' : ''}</span><h3>${esc(s.n)}</h3><p>${esc(s.why)}</p><button class="go" type="button" data-go="${s.k}">See the days →</button></div>`;
}
function prog(i, run) {
  [...$('tprog').children].forEach((el, j) => { el.className = j < i ? 'done' : ''; const b = el.firstChild; b.style.transition = 'none'; b.style.width = j < i ? '100%' : '0'; });
  if (run) { const b = $('tprog').children[i].firstChild; void b.offsetWidth; b.style.transition = `width ${HOLD}ms linear`; b.style.width = '100%'; }
}
function go(i) {
  i = Math.max(0, Math.min(steps.length - 1, i)); tStep = i;
  const run = ++tRun; clearTimeout(tTimer);
  const st = steps[i], tc = $('tcard');
  tc.innerHTML = card(st); tc.classList.remove('swap'); void tc.offsetWidth;
  tc.style.animation = 'none'; void tc.offsetWidth; tc.style.animation = '';
  prog(i, false);
  if (!ready) return;
  clearDay(); markStops(SK[st.k] ? st.k : null);
  const dur = reduce ? 0 : 4500;
  if (st.k === 'home') map.flyTo({ center: [-175, 55], zoom: 1.35, pitch: 0, bearing: 0, duration: dur, essential: true });
  else if (st.k === 'end') map.flyTo({ center: [-160, 38], zoom: 1.3, pitch: 0, bearing: 0, duration: dur, essential: true });
  else { const s = SK[st.k]; map.flyTo({ center: s.ll, zoom: s.cam.zoom, pitch: terrain ? s.cam.pitch : 0, bearing: s.cam.bearing, duration: dur, curve: 1.7, essential: true }); }
  map.once('moveend', () => {
    if (run !== tRun || !touring) return;
    if (!reduce && SK[st.k]) map.easeTo({ bearing: map.getBearing() + 28, duration: HOLD, easing: x => x });
    if (tPaused) return;
    prog(i, true);
    tTimer = setTimeout(() => { if (run === tRun && touring && !tPaused) { if (i < steps.length - 1) go(i + 1); } }, HOLD);
  });
}
function startTour() {
  touring = true; tPaused = false; $('t-pause').textContent = 'Pause';
  document.body.classList.add('touring'); $('tour').hidden = false;
  if (map) setTimeout(() => { map.resize(); go(0); }, 60); else go(0);
}
function stopTour(target) {
  touring = false; tRun++; clearTimeout(tTimer);
  document.body.classList.remove('touring'); $('tour').hidden = true;
  if (map) { map.stop(); setTimeout(() => { map.resize(); if (!target) applyFocus(cur); }, 60); }
  if (target) setTimeout(() => document.getElementById(target).scrollIntoView({ behavior: 'auto' }), 80);
}
$('play').onclick = startTour; $('play-top').onclick = startTour;
$('t-next').onclick = () => go(tStep + 1);
$('t-prev').onclick = () => go(tStep - 1);
$('t-close').onclick = () => stopTour();
$('t-pause').onclick = () => {
  tPaused = !tPaused; $('t-pause').textContent = tPaused ? 'Play' : 'Pause';
  if (tPaused) { clearTimeout(tTimer); prog(tStep, false); } else go(tStep + 1 < steps.length ? tStep + 1 : tStep);
};
$('tcard').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) stopTour(b.dataset.go); });
addEventListener('keydown', e => {
  if (!touring) return;
  if (e.key === 'Escape') stopTour();
  else if (e.key === 'ArrowRight') go(tStep + 1);
  else if (e.key === 'ArrowLeft') go(tStep - 1);
  else if (e.key === ' ') { e.preventDefault(); $('t-pause').click(); }
});

/* ---------- budget ---------- */
const HOT = { Value: .6, Planned: 1, Splurge: 1.7 };
const hotelsBase = S.reduce((a, s) => a + s.rate * s.nt, 0), nights = S.reduce((a, s) => a + s.nt, 0);
const dailyBase = D.reduce((a, d) => a + d.c, 0);
const reg = T.legs.filter(l => l.mode === 'Flight').reduce((a, l) => a + l.cad, 0);
const trains = T.legs.filter(l => l.mode === 'Train').reduce((a, l) => a + l.cad, 0);
const prepC = T.prepCost.reduce((a, p) => a + p[1], 0);
const DEF = { fly: 'Premium economy', hot: 'Planned', day: 100, ext: 0 };
let B = { ...DEF, ...store.get('budget', {}) };
if (!T.longhaul[B.fly] || !HOT[B.hot]) B = { ...DEF };
function calc(b) {
  const h = hotelsBase * HOT[b.hot], dd = dailyBase * b.day / 100;
  const cats = [['Hotels, ' + nights + ' nights', h], ['Food, sights and local rides', dd], ['Long-haul flights', T.longhaul[b.fly]], ['Regional flights and transfers', reg], ['Trains', trains], ['Insurance, eSIM, luggage shipping', prepC]];
  if (b.ext) cats.push(['Shopping and extras', b.ext]);
  return { cats, total: cats.reduce((a, c) => a + c[1], 0) };
}
const plan = calc(DEF).total;
$('st-total').textContent = money(plan); $('st-head').textContent = money(T.cap - plan);
$('c-fly').innerHTML = Object.entries(T.longhaul).map(([k, v]) => `<button type="button" data-v="${esc(k)}">${esc(k)}<small>${money(v)}</small></button>`).join('');
$('c-hot').innerHTML = Object.entries(HOT).map(([k, f]) => `<button type="button" data-v="${k}">${k}<small>~${money(hotelsBase * f / nights)}/night</small></button>`).join('');
let shown = 0, anim = 0;
function countTo(v) {
  const from = shown, t0 = performance.now(), id = ++anim;
  const step = t => { if (id !== anim) return; const f = reduce ? 1 : Math.min(1, (t - t0) / 450); shown = from + (v - from) * (1 - (1 - f) ** 3); $('b-total').textContent = money(shown); if (f < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function renderBudget() {
  store.set('budget', B);
  for (const [id, key] of [['c-fly', 'fly'], ['c-hot', 'hot']]) $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === B[key]));
  $('c-day').value = B.day; $('o-day').textContent = B.day + '%';
  $('c-ext').value = B.ext; $('o-ext').textContent = 'CAD ' + B.ext.toLocaleString('en-CA');
  const { cats, total } = calc(B), cap = T.cap, over = total > cap;
  countTo(total);
  $('b-state').textContent = JSON.stringify(B) === JSON.stringify(DEF) ? 'the plan as written' : 'with your changes';
  document.querySelector('#budget .bigsum').classList.toggle('over', over);
  document.querySelector('#budget .meter').classList.toggle('over', over);
  $('b-bar').style.width = Math.min(100, total / cap * 100) + '%';
  $('b-head').style.width = over ? '0' : (cap - total) / cap * 100 + '%';
  $('b-left').innerHTML = over ? `<b style="color:#ff6b6b">${money(total - cap)} over the cap</b>` : `<b>${money(cap - total)}</b> of headroom`;
  const mx = Math.max(...cats.map(c => c[1]));
  $('b-cats').innerHTML = cats.map(([n, v]) => `<div class="bar"><span>${esc(n)}</span><div class="tr"><i style="width:${v / mx * 100}%"></i></div><b>${money(v)}</b></div>`).join('');
  const per = S.map(s => { const h = s.rate * s.nt * HOT[B.hot], d = s.days.reduce((a, x) => a + x.c, 0) * B.day / 100; return [s, h, d]; });
  const pm = Math.max(...per.map(p => p[1] + p[2]));
  $('b-stops').innerHTML = per.map(([s, h, d]) => `<div class="bar"><span>${esc(s.n)} <small>${s.nt}n</small></span><div class="tr"><i style="width:${h / pm * 100}%"></i><i style="width:${d / pm * 100}%"></i></div><b>${money(h + d)}</b></div>`).join('');
}
$('c-fly').onclick = e => { const b = e.target.closest('button'); if (b) { B.fly = b.dataset.v; renderBudget(); } };
$('c-hot').onclick = e => { const b = e.target.closest('button'); if (b) { B.hot = b.dataset.v; renderBudget(); } };
$('c-day').oninput = e => { B.day = +e.target.value; renderBudget(); };
$('c-ext').oninput = e => { B.ext = +e.target.value; renderBudget(); };
$('c-reset').onclick = () => { B = { ...DEF }; renderBudget(); };
renderBudget();

/* ---------- weather ---------- */
const lo0 = 10, span = 25, pc = t => (t - lo0) / span * 100;
$('wx').innerHTML = `<div class="wr head"><span>Stop</span><span>Low to high, °C</span><span>Rain in June</span></div>` + S.map(s => `<div class="wr">
  <div class="nm"><b>${esc(s.n)}</b><span>${short(s.in)}</span></div>
  <div class="temp"><div class="sc"></div><div class="rg" style="left:${pc(s.wx.lo)}%;width:${pc(s.wx.hi) - pc(s.wx.lo)}%"></div>
    <span class="lo" style="left:${pc(s.wx.lo)}%">${s.wx.lo}°</span><span class="hi" style="left:${pc(s.wx.hi)}%">${s.wx.hi}°</span></div>
  <div class="rain"><i style="width:${Math.max(6, s.wx.mm / 5)}px"></i>${s.wx.mm} mm</div></div>`).join('');

/* ---------- bookings ---------- */
let done = store.get('book', {});
const groups = [...T.bookings].sort((a, b) => a.due.localeCompare(b.due));
function renderBook() {
  let all = 0, n = 0;
  $('bk').innerHTML = groups.map(g => {
    const [y, m, d] = g.due.split('-').map(Number), due = new Date(y, m - 1, d), left = Math.round((due - today) / 864e5);
    const finished = g.i.every(x => done[x[0]]);
    const chip = finished ? ['ok', 'All done'] : left < 0 ? ['late', 'Overdue'] : left <= 21 ? ['soon', `Due in ${left} day${left === 1 ? '' : 's'}`] : ['', 'By ' + short(due)];
    return `<li class="tg"><div><h3>${esc(g.w)}</h3><span class="due ${chip[0]}">${chip[1]}</span></div><div class="items">${g.i.map(([id, t, s]) => { all++; if (done[id]) n++;
      return `<label class="chk" for="b-${id}"><input type="checkbox" id="b-${id}" data-id="${id}"${done[id] ? ' checked' : ''}><span>${esc(t)}<small>${esc(s)}</small></span></label>`; }).join('')}</div></li>`;
  }).join('');
  $('bk-n').textContent = `${n}/${all}`; $('bk-bar').style.width = (all ? n / all * 100 : 0) + '%';
}
$('bk').addEventListener('change', e => { const id = e.target.dataset.id; if (!id) return; done[id] = e.target.checked; store.set('book', done); renderBook(); const el = $('b-' + id); if (el) el.focus(); });
renderBook();

/* ---------- packing ---------- */
let packed = store.get('pack', {});
function renderPack() {
  let all = 0, n = 0;
  $('pk').innerHTML = T.packing.map(([g, items], gi) => `<div><h4>${esc(g)}</h4>${items.map((t, j) => { const id = gi + '-' + j; all++; if (packed[id]) n++;
    return `<label class="chk" for="p-${id}"><input type="checkbox" id="p-${id}" data-id="${id}"${packed[id] ? ' checked' : ''}><span>${esc(t)}</span></label>`; }).join('')}</div>`).join('');
  $('pk-n').textContent = `${n}/${all}`;
}
$('pk').addEventListener('change', e => { const id = e.target.dataset.id; if (!id) return; packed[id] = e.target.checked; store.set('pack', packed); renderPack(); const el = $('p-' + id); if (el) el.focus(); });
renderPack();

/* ---------- phrases ---------- */
const synth = window.speechSynthesis;
$('ph').innerHTML = T.phrases.map((p, i) => `<button type="button" class="phr" data-i="${i}"><small>${esc(p[0])}</small><b lang="${esc(p[4])}">${esc(p[1])}</b><em>${esc(p[2])}</em><span>${esc(p[3])}</span></button>`).join('');
$('ph').addEventListener('click', e => {
  const b = e.target.closest('.phr'); if (!b || !synth) return;
  const p = T.phrases[+b.dataset.i];
  try {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(p[1]); u.lang = p[4]; u.rate = .85;
    const vs = synth.getVoices(), lc = p[4].toLowerCase();
    u.voice = vs.find(v => v.lang.replace('_', '-').toLowerCase() === lc) || vs.find(v => v.lang.toLowerCase().startsWith(lc.slice(0, 2))) || null;
    b.classList.add('say'); u.onend = u.onerror = () => b.classList.remove('say');
    synth.speak(u);
  } catch (err) { b.classList.remove('say'); }
});

/* ---------- currency ---------- */
const NAMES = { CAD: 'Canadian dollars', JPY: 'Japanese yen', KRW: 'Korean won', CNY: 'Chinese yuan', HKD: 'Hong Kong dollars' };
$('fx-c').innerHTML = Object.keys(T.fx).map(c => `<option value="${c}">${c}</option>`).join('');
$('fx-c').value = store.get('fxc', 'CAD');
function renderFx() {
  const a = parseFloat($('fx-a').value) || 0, c = $('fx-c').value, cad = a / T.fx[c];
  store.set('fxc', c);
  $('fx-o').innerHTML = Object.keys(T.fx).filter(k => k !== c).map(k => { const v = cad * T.fx[k];
    return `<div><span>${NAMES[k]}</span><b>${v.toLocaleString('en-CA', { maximumFractionDigits: ['JPY', 'KRW'].includes(k) ? 0 : 2 })}</b></div>`; }).join('');
}
$('fx-a').oninput = renderFx; $('fx-c').onchange = renderFx; renderFx();

/* ---------- credits ---------- */
$('credits').innerHTML = Object.values(CR).map(c => `<li><a href="${esc(c.u)}" target="_blank" rel="noopener">${esc(c.t)}</a>: ${esc(c.a || 'Unknown author')}, ${esc(c.l)}</li>`).join('');
})();
