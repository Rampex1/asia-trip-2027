(() => {
'use strict';
const T = window.TRIP, GEO = window.GEO || {}, CR = window.CREDITS || {};
const $ = id => document.getElementById(id);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem('trip27-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('trip27-' + k, JSON.stringify(v)); } catch (e) {} }
};
const money = n => '$' + Math.round(n).toLocaleString('en-CA');
const icon = (n, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} aria-hidden="true"><use href="#i-${n}"/></svg>`;
let toastT;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- dates ---------- */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const [Y, M, D0] = T.start.split('-').map(Number);
const dayDate = i => new Date(Y, M - 1, D0 + i);
const short = d => `${d.getDate()} ${MON[d.getMonth()]}`;
const long = d => `${WD[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const qToday = new URLSearchParams(location.search).get('today');
const now = qToday ? new Date(qToday + 'T' + new Date().toTimeString().slice(0, 8)) : new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const tIdx = Math.round((today - new Date(Y, M - 1, D0)) / 864e5);
const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const words = n => n < 20 ? NUMW[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + NUMW[n % 10] : '');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const listJoin = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

/* ---------- data prep ---------- */
const S = T.stops, D = T.days, P = T.places;
const SK = Object.fromEntries(S.map(s => [s.k, s]));
const ll = id => GEO[id] || P[id].ll;
const TZ = { Japan: 'Asia/Tokyo', Korea: 'Asia/Seoul', China: 'Asia/Shanghai', 'Hong Kong': 'Asia/Hong_Kong' };
const CUR = { Japan: 'JPY', Korea: 'KRW', China: 'CNY', 'Hong Kong': 'HKD' };
let ni = 1;
S.forEach(s => { s.in = dayDate(ni); s.out = dayDate(ni + s.nt); ni += s.nt; s.days = []; s.tz = TZ[s.c] || 'UTC'; });
const placeStop = {};
D.forEach((d, i) => {
  d.i = i; d.n = i + 1; d.pl = []; d.num = {}; let n = 0;
  d.p.forEach(r => { const id = r[2]; if (id && P[id] && !d.pl.includes(id)) { d.pl.push(id); d.num[id] = P[id].h ? 'H' : String(++n); placeStop[id] ??= d.s; } });
  SK[d.s].days.push(d);
});
const regionOf = id => {
  const c = P[id].c;
  if (c === 'Montreal') return 'ca';
  if (c === 'Macau') return 'mo';
  const s = SK[placeStop[id]];
  return !s ? 'jp' : s.c === 'China' ? 'cn' : s.c === 'Korea' ? 'kr' : s.c === 'Hong Kong' ? 'hk' : 'jp';
};
const LANG = { jp: 'ja', kr: 'ko', cn: 'zh', hk: 'zh-Hant', mo: 'zh-Hant', ca: 'en' };
const nights = S.reduce((a, s) => a + s.nt, 0);
const countries = [...new Set(S.map(s => s.c === 'Korea' ? 'Korea' : s.c))];
const flights = T.legs.filter(l => l.mode === 'Flight').length, trains = T.legs.filter(l => l.mode === 'Train').length;
const imgDay = n => `img/d${n}.jpg`;
const imgPlace = id => P[id].ph ? `img/p/${id}.jpg` : null;
const glyph = (s, cls = 'g') => `<span class="${cls}" lang="${s.c === 'Hong Kong' ? 'zh-Hant' : s.l}">${esc(s.g)}</span>`;

function mapLinks(id) {
  const p = P[id], [lon, lat] = ll(id), r = regionOf(id), q = encodeURIComponent(p.n + ', ' + p.c);
  const g = `https://www.google.com/maps/search/?api=1&query=${q}`;
  const nav = r === 'cn' ? `https://uri.amap.com/navigation?to=${lon},${lat},${encodeURIComponent(p.loc || p.n)}&mode=bus&coordinate=wgs84&callnative=1`
    : `https://www.google.com/maps/dir/?api=1&destination=${q}&travelmode=transit`;
  const alt = r === 'cn' ? ['Amap', `https://uri.amap.com/marker?position=${lon},${lat}&name=${encodeURIComponent(p.loc || p.n)}&coordinate=wgs84&callnative=1`]
    : r === 'kr' ? ['Naver Map', `https://map.naver.com/p/search/${encodeURIComponent(p.loc || p.n)}`] : null;
  return { nav, g, alt };
}
function placeLinks(id) {
  const l = mapLinks(id);
  return (l.alt ? `<a href="${l.alt[1]}" target="_blank" rel="noopener">${l.alt[0]}</a>` : '') + `<a href="${l.g}" target="_blank" rel="noopener">Google Maps</a>`;
}

/* ---------- now / next ---------- */
const WORDT = { 'early morning': 420, morning: 540, 'late morning': 660, midday: 720, noon: 720, lunch: 750, afternoon: 840, 'late afternoon': 960, sunset: 1110, dusk: 1140, evening: 1140, dinner: 1170, night: 1260, late: 1350 };
function rowMin(t) {
  const m = String(t).match(/(\d{1,2})[:.](\d{2})/);
  if (m) return +m[1] * 60 + +m[2];
  return WORDT[String(t).toLowerCase().trim()] ?? null;
}
function localNow(tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
  return +p.hour * 60 + +p.minute;
}
function nowNext(d) {
  const s = SK[d.s], m = localNow(s.tz); let cur = null, nxt = null;
  d.p.forEach((r, k) => { const t = rowMin(r[0]); if (t == null) return; if (t <= m) cur = k; else if (nxt == null) nxt = k; });
  return { cur, nxt };
}

/* ---------- sunrise / sunset (NOAA approximation) ---------- */
function sunUTC(date, lat, lon, rising) {
  const R = Math.PI / 180, N = Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 0)) / 864e5);
  const lh = lon / 15, t = N + ((rising ? 6 : 18) - lh) / 24, Mn = .9856 * t - 3.289;
  let L = (Mn + 1.916 * Math.sin(Mn * R) + .02 * Math.sin(2 * Mn * R) + 282.634 + 720) % 360;
  let RA = (Math.atan(.91764 * Math.tan(L * R)) / R + 720) % 360;
  RA = (RA + Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90) / 15;
  const sd = .39782 * Math.sin(L * R), cd = Math.cos(Math.asin(sd));
  const ch = (Math.cos(90.833 * R) - sd * Math.sin(lat * R)) / (cd * Math.cos(lat * R));
  if (ch > 1 || ch < -1) return null;
  const H = (rising ? 360 - Math.acos(ch) / R : Math.acos(ch) / R) / 15;
  const UT = ((H + RA - .06571 * t - 6.622 - lh) % 24 + 24) % 24;
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) + UT * 36e5;
}
const hm = (ms, tz) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ms);

/* ---------- FX (live with fallback) ---------- */
let FX = { ...T.fx, ...store.get('fx', {}).r }, fxAsOf = store.get('fx', {}).d || null;
async function loadFx() {
  const c = store.get('fx', {});
  if (c.t && Date.now() - c.t < 12 * 36e5) return;
  try {
    const r = await fetch('https://api.frankfurter.dev/v1/latest?base=CAD&symbols=JPY,KRW,CNY,HKD');
    if (!r.ok) throw 0;
    const j = await r.json();
    FX = { CAD: 1, ...T.fx, ...j.rates }; fxAsOf = j.date;
    store.set('fx', { t: Date.now(), r: j.rates, d: j.date });
    renderFx(); renderActual();
  } catch (e) {}
}
const toCad = (a, cur) => cur === 'CAD' ? a : a / (FX[cur] || T.fx[cur] || 1);

/* ---------- weather ---------- */
const WMO = c => c <= 1 ? ['sun', 'Clear'] : c === 2 ? ['partly', 'Partly cloudy'] : c === 3 ? ['cloud', 'Cloudy'] : c < 50 ? ['fog', 'Fog'] : c >= 95 ? ['storm', 'Thunderstorms'] : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) ? ['rain', 'Rain'] : ['cloud', 'Mixed'];
let wxData = store.get('wx', null), wxReq = null;
function loadWx() {
  if (wxData && Date.now() - wxData.t < 3 * 36e5) return Promise.resolve(wxData);
  if (wxReq) return wxReq;
  const la = S.map(s => s.ll[1].toFixed(3)).join(','), lo = S.map(s => s.ll[0].toFixed(3)).join(',');
  wxReq = fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16`)
    .then(r => { if (!r.ok) throw 0; return r.json(); })
    .then(j => { const a = Array.isArray(j) ? j : [j]; wxData = { t: Date.now(), s: Object.fromEntries(S.map((s, i) => [s.k, a[i].daily])) }; store.set('wx', wxData); return wxData; })
    .catch(() => wxData).finally(() => { wxReq = null; });
  return wxReq;
}
function wxFor(k, date) {
  const f = wxData && wxData.s[k]; if (!f) return null;
  const j = f.time.indexOf(iso(date)); if (j < 0) return null;
  return { code: f.weather_code[j], hi: Math.round(f.temperature_2m_max[j]), lo: Math.round(f.temperature_2m_min[j]), pp: f.precipitation_probability_max[j] };
}

/* ---------- header, overview ---------- */
const N = D.length, endD = dayDate(N - 1);
$('brand-name').textContent = T.name || 'Asia 2027';
document.title = T.name || 'Asia 2027';
function renderCount() {
  const c = $('count');
  if (tIdx < 0) { c.innerHTML = `<b>${-tIdx}</b> days to go`; c.href = '#/book'; }
  else if (tIdx < N) { c.innerHTML = `Today · Day <b>${tIdx + 1}</b>`; c.href = `#/day/${tIdx + 1}`; c.classList.add('live'); }
  else { c.textContent = 'Welcome home'; c.href = '#/days'; }
}
renderCount();
$('ov-title').innerHTML = `${cap(words(N))} days in ${esc(listJoin(countries))}`;
$('ov-dates').innerHTML = `<span>${long(dayDate(0))} – ${long(endD)} ${endD.getFullYear()}</span><i></i><span>${S.length} stops</span>${tIdx < 0 ? `<i></i><span class="cdn">${-tIdx} days to go</span>` : ''}`;
$('ov-lead').textContent = T.lead || '';
const routeSub = T.routeNote || '';
$('route-sub').textContent = routeSub;

function renderToday() {
  if (tIdx < 0 || tIdx >= N) return;
  const d = D[tIdx], s = SK[d.s], c = $('todaycard'), { cur, nxt } = nowNext(d);
  c.hidden = false;
  c.innerHTML = `<div class="tl"><span>Today, ${long(today)} · ${esc(s.n)}</span><span>Day ${tIdx + 1} of ${N}</span></div><h2>${esc(d.t)}</h2>
    ${cur != null || nxt != null ? `<div class="nn">${cur != null ? `<b>Now</b><span>${esc(d.p[cur][1])}</span>` : ''}${nxt != null ? `<b>Next</b><span>${esc(d.p[nxt][0])} · ${esc(d.p[nxt][1])}</span>` : ''}</div>` : ''}
    <a class="btn sm" href="#/day/${tIdx + 1}">Open today's sheet ${icon('right')}</a>`;
}
renderToday();

/* ribbon */
$('ribbon').innerHTML = S.map(s => `<a href="#/stop/${s.k}" data-k="${s.k}">
  <div class="ph"><img src="img/s-${s.k}.jpg" alt="${esc(s.n)}" loading="lazy" decoding="async">${glyph(s)}<em>${s.nt} night${s.nt > 1 ? 's' : ''}</em></div>
  <div class="tx"><b>${esc(s.n)}</b><span>${short(s.in)} – ${short(s.out)}</span></div></a>`).join('');
$('nights').innerHTML = S.map(s => `<a href="#/stop/${s.k}" data-k="${s.k}" style="--n:${s.nt}" title="${esc(s.n)}, ${s.nt} nights" aria-label="${esc(s.n)}, ${s.nt} nights"></a>`).join('');
const rib = $('ribbon');
$('r-prev').onclick = () => rib.scrollBy({ left: -rib.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' });
$('r-next').onclick = () => rib.scrollBy({ left: rib.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' });

/* day cards (overview) */
function dayCard(d) {
  const rows = d.p.map(([tm, x, id]) => {
    if (!id || !P[id]) return `<li><time>${esc(tm)}</time><p>${esc(x)}</p></li>`;
    return `<li class="pl" data-day="${d.i}" data-place="${id}" tabindex="0"><time>${esc(tm)}</time><div><p>${esc(x)}</p>
      <div class="pk"><span class="pnum${P[id].h ? ' h' : ''}">${d.num[id]}</span><span>${esc(P[id].n)}</span>${placeLinks(id)}</div></div></li>`;
  }).join('');
  const meta = d.e ? `<b>Eat:</b> ${esc(d.e)}` : d.m ? `<b>Move:</b> ${esc(d.m)}` : d.k ? `<b>Tip:</b> ${esc(d.k)}` : '';
  return `<article class="day${d.i === tIdx ? ' today' : ''}" id="d${d.n}" data-focus="day:${d.i}">
    <a class="dph" href="#/day/${d.n}" aria-label="Day ${d.n}: open the day sheet"><img src="${imgDay(d.n)}" alt="" loading="lazy" decoding="async">
      <div class="ov"><div class="dn"><b>Day ${d.n}</b>${long(dayDate(d.i))}</div><span class="spend">about ${money(d.c)}</span></div></a>
    <div class="dbody"><h3>${esc(d.t)}</h3><ol class="plan">${rows}</ol>
      <div class="dfoot"><p class="meta">${meta}</p><a class="open" href="#/day/${d.n}">Open the day sheet ${icon('right')}</a></div></div></article>`;
}
$('stops').innerHTML = S.map(s => {
  const st = P[s.stay];
  return `<section class="stop" id="${s.k}">
    <div data-focus="stop:${s.k}">
      <div class="cover"><img src="img/s-${s.k}.jpg" alt="${esc(s.n)}" loading="lazy" decoding="async">
        <div class="ov">${glyph(s)}<div><h2>${esc(s.n)}</h2><span class="when">${short(s.in)} – ${short(s.out)} · ${s.nt} night${s.nt > 1 ? 's' : ''}</span></div></div></div>
      <div class="sbody"><p>${esc(s.why)}</p>
        <dl class="facts">
          <div><dt>Stay</dt><dd><a href="https://www.google.com/search?q=${encodeURIComponent(st.n + ' ' + st.c)}" target="_blank" rel="noopener">${esc(st.n)}</a></dd></div>
          <div><dt>About per night</dt><dd class="big">${money(s.rate)}</dd></div>
          <div><dt>Weather · ${s.wx.hi}° / ${s.wx.lo}°</dt><dd>${esc(s.wx.note)}</dd></div>
        </dl></div>
    </div>
    <div class="days">${s.days.map(dayCard).join('')}</div></section>`;
}).join('');

/* ---------- map ---------- */
const HOME = T.home.ll, YVR = [-123.18, 49.19];
let map = null, ready = false, terrain = true, cur = 'all', touring = false, routeName = 'overview';
const stopMk = {}; let dayMk = [], popup = null, dayPts = [], shownDay = -1;
const empty = { type: 'FeatureCollection', features: [] };
const RR = Math.PI / 180;
function unwrap(c) { for (let i = 1; i < c.length; i++) { while (c[i][0] - c[i - 1][0] > 180) c[i][0] -= 360; while (c[i][0] - c[i - 1][0] < -180) c[i][0] += 360; } return c; }
function gc(a, b, n) {
  const l1 = a[0] * RR, p1 = a[1] * RR, l2 = b[0] * RR, p2 = b[1] * RR;
  const d = 2 * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2);
    const y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2);
    const z = A * Math.sin(p1) + B * Math.sin(p2);
    out.push([Math.atan2(y, x) / RR, Math.atan2(z, Math.hypot(x, y)) / RR]);
  }
  return out;
}
function bend(a, b, k, n = 48) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], cx = mx - dy * k, cy = my + dx * k;
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]; });
}
const legs = T.legs.filter(l => l.f && l.t && (l.f === 'home' || SK[l.f]) && (l.t === 'home' || SK[l.t])).map(l => {
  const a = l.f === 'home' ? HOME : SK[l.f].ll, b = l.t === 'home' ? HOME : SK[l.t].ll;
  let c;
  if (l.f === 'home') c = unwrap(gc(HOME, b, 120));
  else if (l.t === 'home') c = unwrap([...gc(a, YVR, 90), ...gc(YVR, HOME, 40).slice(1)]);
  else c = bend(a, b, l.mode === 'Flight' ? .2 : .07);
  return { m: l.mode === 'Flight' ? 'Flight' : 'Train', c };
});
const bnds = pts => pts.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(pts[0], pts[0]));
const pad = () => innerWidth < 1000 ? { top: 54, bottom: 50, left: 50, right: 60 } : { top: 90, bottom: 90, left: 110, right: 110 };
const label = t => { $('maplabel').textContent = t; };
function fly(opt, instant) { map.flyTo({ ...opt, duration: reduce || instant ? 0 : (opt.duration || 2400), essential: true, curve: 1.5 }); }
function flyPts(pts, pitch, bearing, instant, maxZoom = 15) {
  const c = map.cameraForBounds(bnds(pts), { padding: pad(), bearing, maxZoom });
  if (c) fly({ center: c.center, zoom: Math.min(maxZoom, c.zoom - (pitch ? .4 : 0)), bearing, pitch: terrain ? pitch : 0 }, instant);
}
function clearDay() {
  dayMk.forEach(m => m.remove()); dayMk = []; dayPts = []; shownDay = -1; if (map) map.off('moveend', groupPins);
  if (popup) popup.remove();
  if (ready) { map.getSource('daypath').setData(empty); map.getSource('daydone').setData(empty); }
}
function showDay(d) {
  clearDay(); shownDay = d.i;
  d.pl.forEach(id => {
    const el = document.createElement('div'), h = P[id].h;
    el.className = 'pinw'; el.dataset.id = id;
    el.innerHTML = `<div class="pin${h ? ' h' : ''}"><b>${d.num[id]}</b></div>`; el.title = P[id].n;
    el.addEventListener('click', e => { e.stopPropagation(); if (el.dataset.grp) { flyPts(el.dataset.grp.split(',').map(ll), map.getPitch(), map.getBearing(), false, 18); return; } focusPlace(d.i, id); const sc = document.querySelector(`#pg-day:not([hidden]) .scene[data-place="${id}"]`); if (sc) sc.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); });
    dayMk.push(new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -4] }).setLngLat(ll(id)).addTo(map));
  });
  map.off('moveend', groupPins); map.on('moveend', groupPins);
  dayPts = d.pl.filter(id => regionOf(id) !== 'ca').map(id => ({ id, c: ll(id) }));
  map.getSource('daypath').setData(dayPts.length > 1 ? { type: 'Feature', geometry: { type: 'LineString', coordinates: dayPts.map(p => p.c) } } : empty);
}
// The label on a pin that stands for several overlapping ones: the hotel ('H') first, then the stops' numbers as a run
// (3–6), a count (3 +4) or a list (3·5).
function pinLabel(labels) {
  const ns = labels.filter(n => n !== 'H').map(Number).sort((x, y) => x - y), h = labels.includes('H') ? ['H'] : [];
  if (!ns.length) return 'H';
  const run = ns.at(-1) - ns[0] === ns.length - 1;
  const tail = run && ns.length > 2 ? `${ns[0]}–${ns.at(-1)}` : ns.length > 3 ? `${ns[0]} +${ns.length - 1}` : ns.join('·');
  return [...h, tail].join('·');
}
function groupPins() {
  const kept = [];
  dayMk.forEach(m => {
    const el = m.getElement(), pt = map.project(m.getLngLat()), b = el.querySelector('b');
    b.textContent = b.dataset.n ||= b.textContent; el.style.visibility = ''; el.dataset.grp = '';
    const lead = kept.find(k => Math.hypot(k.pt.x - pt.x, k.pt.y - pt.y) < 28);
    if (lead) { el.style.visibility = 'hidden'; lead.ids.push(el.dataset.id); lead.ns.push(b.dataset.n); const lb = lead.el.querySelector('b'); lb.textContent = pinLabel(lead.ns); lead.el.dataset.grp = lead.ids.join(','); }
    else kept.push({ el, pt, ids: [el.dataset.id], ns: [b.dataset.n] });
  });
}
function drawDone(id) {
  const k = dayPts.findIndex(p => p.id === id);
  map.getSource('daydone').setData(k > 0 ? { type: 'Feature', geometry: { type: 'LineString', coordinates: dayPts.slice(0, k + 1).map(p => p.c) } } : empty);
}
function markStops(k) { for (const [key, m] of Object.entries(stopMk)) { const el = m.getElement(); el.classList.toggle('dim', !!k && key !== k); el.classList.toggle('cur', key === k); } }
function pinOn(id) { dayMk.forEach(m => { const el = m.getElement(); el.firstChild.classList.toggle('on', el.dataset.id === id); el.style.zIndex = el.dataset.id === id ? 5 : ''; }); }
function applyFocus(key, instant) {
  cur = key;
  if (!ready) return;
  const [t, v, w] = key.split(':');
  $('mapwrap').classList.toggle('dayview', t === 'day' || t === 'place');
  if (t === 'all') {
    clearDay(); markStops(null); label('The whole route');
    flyPts(S.map(s => s.ll), 0, 0, instant, 6);
  } else if (t === 'stop') {
    const s = SK[v]; clearDay(); markStops(v);
    label(`${s.n} · ${short(s.in)} – ${short(s.out)}`);
    fly({ center: s.ll, zoom: s.cam.zoom, pitch: terrain ? s.cam.pitch : 0, bearing: s.cam.bearing }, instant);
  } else if (t === 'day') {
    const d = D[+v], s = SK[d.s]; showDay(d); markStops(d.s);
    label(`Day ${d.n} · ${d.t}`);
    if (d.i === 0) { fly({ center: [-175, 55], zoom: 1.4, pitch: 0, bearing: 0, duration: 3000 }, instant); return; }
    const pts = dayPts.map(p => p.c);
    if (pts.length === 0) fly({ center: s.ll, zoom: s.cam.zoom, pitch: terrain ? s.cam.pitch : 0, bearing: s.cam.bearing }, instant);
    else if (pts.length === 1) fly({ center: pts[0], zoom: 14, pitch: terrain ? 60 : 0, bearing: s.cam.bearing }, instant);
    else flyPts(pts, 52, s.cam.bearing, instant);
  } else if (t === 'place') focusPlace(+v, w, instant);
}
function focusPlace(di, id, instant) {
  if (!ready || !P[id]) return;
  const d = D[di];
  if (shownDay !== di) { showDay(d); markStops(d.s); }
  $('mapwrap').classList.add('dayview');
  label(`Day ${d.n} · ${P[id].n}`);
  pinOn(id); drawDone(id);
  if (regionOf(id) === 'ca') { fly({ center: ll(id), zoom: 11, pitch: 0, bearing: 0 }, instant); return; }
  fly({ center: ll(id), zoom: 15.4, pitch: terrain ? 62 : 0, bearing: (map.getBearing() + 18) % 360, duration: 1900 }, instant);
  if (popup) popup.remove();
  popup = new maplibregl.Popup({ offset: 34, closeButton: false, maxWidth: '260px' }).setLngLat(ll(id))
    .setHTML(`<b>${esc(P[id].n)}</b><span>${esc(P[id].c)} · day ${d.n}</span>`).addTo(map);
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
  map = new maplibregl.Map({ container: 'map', style: 'https://tiles.openfreemap.org/styles/dark', center: [150, 38], zoom: 1.6, maxPitch: 80, attributionControl: { compact: true }, fadeDuration: 150 });
  map.on('error', e => console.warn('map:', e && e.error && e.error.message));
  map.on('style.load', () => { try { map.setProjection({ type: 'globe' }); } catch (e) {} });
  map.on('zoom', () => { const z = map.getZoom(), w = $('mapwrap'); w.classList.toggle('far', z < 6.5); w.classList.toggle('vfar', z < 3.3); });
  map.on('load', () => {
    document.querySelector('.maplibregl-compact-show')?.classList.remove('maplibregl-compact-show');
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
    map.addSource('daydone', { type: 'geojson', data: empty });
    const rail = ['==', ['get', 'm'], 'Train'], air = ['==', ['get', 'm'], 'Flight'];
    map.addLayer({ id: 'r-glow', type: 'line', source: 'route', filter: rail, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#f0492f', 'line-width': 12, 'line-opacity': .22, 'line-blur': 8 } });
    map.addLayer({ id: 'r-rail', type: 'line', source: 'route', filter: rail, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#f0492f', 'line-width': 3.5 } });
    map.addLayer({ id: 'r-air', type: 'line', source: 'route', filter: air, layout: { 'line-cap': 'round' }, paint: { 'line-color': '#ffe7de', 'line-width': 2, 'line-opacity': .85, 'line-dasharray': [1.2, 2.2] } });
    map.addLayer({ id: 'd-path', type: 'line', source: 'daypath', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffcf3f', 'line-width': 2.5, 'line-opacity': .45, 'line-dasharray': [1, 1.8] } });
    map.addLayer({ id: 'd-glow', type: 'line', source: 'daydone', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffcf3f', 'line-width': 10, 'line-opacity': .2, 'line-blur': 6 } });
    map.addLayer({ id: 'd-done', type: 'line', source: 'daydone', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffcf3f', 'line-width': 3.5 } });
    S.forEach(s => {
      const el = document.createElement('div'), lf = s.lf ?? ['ckg', 'ctu'].includes(s.k);
      el.className = 'mk' + ((s.minor ?? ['hak', 'osa'].includes(s.k)) ? ' minor' : '') + (lf ? ' lf' : '');
      el.innerHTML = `<i></i><span>${esc(s.n)}<small>${s.nt}n</small></span>`;
      el.addEventListener('click', e => { e.stopPropagation(); if (touring) return; location.hash = '#/stop/' + s.k; });
      stopMk[s.k] = new maplibregl.Marker({ element: el, anchor: lf ? 'right' : 'left', offset: [lf ? 7 : -7, 0] }).setLngLat(s.ll).addTo(map);
    });
    ready = true;
    setTerrain(terrain);
    drawRoute();
    setTimeout(() => applyFocus(cur, false), 300);
  });
}
try { if (typeof maplibregl === 'undefined') throw 0; initMap(); } catch (e) { $('mapfail').hidden = false; }
$('m-all').onclick = () => applyFocus(routeName === 'day' ? cur.replace(/^place:(\d+):.*/, 'day:$1') : 'all');
$('m-3d').onclick = () => setTerrain(!terrain);
$('m-big').onclick = () => { const on = document.body.classList.toggle('big'); $('m-big').textContent = on ? 'Close' : 'Expand'; if (map) setTimeout(() => map.resize(), 50); };

/* scroll sync */
let wt = null;
const io = new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) {
    const k = e.target.dataset.focus;
    clearTimeout(wt);
    wt = setTimeout(() => {
      if (touring) return;
      const [t, v] = k.split(':');
      if (routeName === 'overview' || routeName === 'stop') {
        $$('.day.on').forEach(x => x.classList.remove('on'));
        const sk = t === 'stop' ? v : t === 'day' ? D[+v].s : null;
        if (t === 'day') $('d' + (+v + 1)).classList.add('on');
        $$('.nights a').forEach(a => a.classList.toggle('cur', a.dataset.k === sk));
      } else if (routeName === 'day') {
        $$('#pg-day .scene.on').forEach(x => x.classList.remove('on'));
        if (t === 'place') e.target.classList.add('on');
      }
      if (k !== cur) applyFocus(k);
    }, 160);
  }
}, { rootMargin: '-46% 0px -46% 0px' });
const heroIO = new IntersectionObserver(es => es.forEach(e => document.body.classList.toggle('scrolled', !e.isIntersecting && e.boundingClientRect.top < 0)));
const observe = root => $$('[data-focus]', root).forEach(el => io.observe(el));
observe($('pg-overview'));

function rowClicks(root) {
  root.addEventListener('click', e => {
    if (e.target.closest('a,button,input,textarea,select')) return;
    const li = e.target.closest('[data-place]'); if (!li) return;
    focusPlace(+li.dataset.day, li.dataset.place);
    $$('li.hot').forEach(x => x.classList.remove('hot')); li.classList.add('hot');
  });
  root.addEventListener('keydown', e => {
    const li = e.target.closest && e.target.closest('li.pl');
    if (li && (e.key === 'Enter' || e.key === ' ') && e.target === li) { e.preventDefault(); li.click(); }
  });
}
rowClicks($('stops'));
$('stops').addEventListener('mouseover', e => { const li = e.target.closest('li.pl'); if (li && cur.startsWith('day:' + li.dataset.day)) pinOn(li.dataset.place); });

/* ---------- day sheet ---------- */
const DRV = { jp: 'ここに行ってください', kr: '여기로 가 주세요', cn: '请带我去这里', hk: '唔該，帶我去呢度', mo: '唔該，帶我去呢度', ca: 'Please take me here' };
let notes = store.get('notes', {}), ticks = store.get('ticks', {}), spend = store.get('spend', {});
const modeIcon = s => /flight|fly|plane|air/i.test(s) ? 'plane' : /ferry|boat|cruise|turbojet/i.test(s) ? 'ferry' : /bus\b|coach/i.test(s) ? 'bus' : /taxi|didi|car|driver|uber|kakao/i.test(s) ? 'car' : /walk|on foot|stroll|steps/i.test(s) ? 'walk' : 'train';

function sceneHTML(d, r, k, first) {
  const [tm, x, id, how] = r, p = id && P[id], lang = p ? LANG[regionOf(id)] : '';
  const ph = p && imgPlace(id);
  let card = '';
  if (p && first) {
    const l = mapLinks(id), facts = [['How long', p.dur], ['Best time', p.best], ['Open', p.hrs], ['Tickets', p.tix]].filter(f => f[1]);
    card = `<div class="pc">
      ${ph ? `<div class="pph"><img src="${ph}" alt="${esc(p.n)}" loading="lazy" decoding="async">${p.loc ? `<span class="loc g" lang="${lang}">${esc(p.loc)}</span>` : ''}</div>` : ''}
      <div class="pin-h"><h3>${esc(p.n)}</h3>${!ph && p.loc ? `<span class="loc" lang="${lang}">${esc(p.loc)}</span>` : ''}</div>
      <div class="pbd">${p.what ? `<p>${esc(p.what)}</p>` : ''}${p.see ? `<p class="see">${esc(p.see)}</p>` : ''}
        ${facts.length || p.tip ? `<dl class="pfacts">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}${p.tip ? `<div class="wide tipx"><dt>Insider tip</dt><dd>${esc(p.tip)}</dd></div>` : ''}</dl>` : ''}</div>
      <div class="pact"><a href="${l.nav}" target="_blank" rel="noopener">${icon('nav')}Directions</a>${l.alt ? `<a href="${l.alt[1]}" target="_blank" rel="noopener">${icon('pin')}${l.alt[0]}</a>` : ''}<a href="${l.g}" target="_blank" rel="noopener">${icon('pin')}Google Maps</a>${p.loc || p.addr ? `<button type="button" class="drv-b" data-drv="${id}">${icon('car')}Show the driver</button>` : ''}${p.addr ? `<button type="button" data-copy="${esc(p.addr)}">${icon('copy')}Copy address</button>` : ''}</div>
    </div>`;
  }
  return `<li class="scene"${p ? ` data-focus="place:${d.i}:${id}" data-place="${id}" data-day="${d.i}"` : ''}>
    <div class="tm"><time>${esc(tm)}</time>${p ? `<span class="pnum${p.h ? ' h' : ''}">${d.num[id]}</span>` : '<span class="dot"></span>'}</div>
    <div class="body">${how ? `<p class="how">${icon(modeIcon(how))}<span>${esc(how)}</span></p>` : ''}<p class="what">${esc(x)}</p>${card}</div></li>`;
}
function renderDay(n) {
  const d = D[n - 1], s = SK[d.s], date = dayDate(d.i), el = $('pg-day');
  const prev = D[n - 2], next = D[n];
  const [lon, lat] = s.ll, sr = sunUTC(date, lat, lon, true), ss = sunUTC(date, lat, lon, false);
  const bring = d.bring || [], book = d.book || [], stay = next ? SK[d.s].stay : null;
  const logs = spend[d.i] || [];
  el.innerHTML = `
  <nav class="dnav" aria-label="Day navigation">
    <a href="${prev ? '#/day/' + prev.n : '#/days'}"${prev ? '' : ' aria-disabled="true"'}>${icon('left')}${prev ? 'Day ' + prev.n : 'Start'}</a>
    <a class="mid" href="#/days"><b>Day ${n}</b> of ${N}<span class="dt"> · ${long(date)}</span> · ${esc(s.n)}<span class="nn" id="nownext"></span></a>
    <a href="${next ? '#/day/' + next.n : '#/days'}"${next ? '' : ' aria-disabled="true"'}>${next ? 'Day ' + next.n : 'End'}${icon('right')}</a>
  </nav>
  <header class="dhero" data-focus="day:${d.i}">
    <img src="${imgDay(n)}" alt="">${glyph(s)}
    <div class="hx">
      <h1>${esc(d.t)}</h1>
      ${d.intro ? `<p class="intro-t">${esc(d.intro)}</p>` : ''}
    </div>
  </header>
  <dl class="glance">
    <div><dt>${icon('yen')}Spend today</dt><dd>about ${money(d.c)}<small>food, sights, local rides</small></dd></div>
    <div><dt>${icon('walk')}On foot</dt><dd>${esc(d.walk || '—')}<small>${d.m ? esc(d.m) : 'stay comfortable'}</small></dd></div>
    <div><dt>${icon('sunrise')}Sun</dt><dd>${sr ? hm(sr, s.tz) : '—'} – ${ss ? hm(ss, s.tz) : '—'}<small>sunrise to sunset, local time</small></dd></div>
    <div><dt>${icon('partly')}Weather</dt><dd id="dwx">usually ${s.wx.hi}° / ${s.wx.lo}°<small>${MONL[date.getMonth()]} average</small></dd></div>
  </dl>
  ${bring.length ? `<section class="blk"><h2>${icon('check')}Have these on you</h2><div class="ready">
    ${bring.length ? `<section>${bring.map((b, k) => `<label class="tick"><input type="checkbox" data-tick="${d.i}:${k}"${ticks[d.i + ':' + k] ? ' checked' : ''}><span>${esc(b)}</span></label>`).join('')}</section>` : ''}
  </div></section>` : ''}
  <section class="blk"><h2>${icon('clock')}The plan</h2><ol class="scenes">${(() => { const seen = new Set(); return d.p.map((r, k) => { const f = r[2] && !seen.has(r[2]); if (r[2]) seen.add(r[2]); return sceneHTML(d, r, k, f); }).join(''); })()}</ol></section>
  ${d.food && d.food.length ? `<section class="blk"><h2>${icon('bowl')}What to eat</h2><div class="food">${d.food.map(f => `<div class="dish"><b>${esc(f.n)}</b>${f.loc ? `<span class="lc">${esc(f.loc)}</span>` : ''}<p>${esc(f.what)}</p>${f.price ? `<span class="pr">${esc(f.price)}</span>` : ''}</div>`).join('')}</div></section>`
    : d.e ? `<section class="blk"><h2>${icon('bowl')}What to eat</h2><div class="food"><div class="dish"><p>${esc(d.e)}</p></div></div></section>` : ''}
  ${d.rain || d.k ? `<section class="blk"><h2>${icon('umbrella')}If things change</h2><div class="planb">
    ${d.rain ? `<div><h3>${icon('rain')}Plan B</h3><p>${esc(d.rain)}</p></div>` : ''}
    ${d.k ? `<div class="tipb"><h3>${icon('sun')}Today's tip</h3><p>${esc(d.k)}</p></div>` : ''}</div></section>` : ''}
  ${stay && P[stay] ? (() => { const h = P[stay], l = mapLinks(stay), lang = LANG[regionOf(stay)]; return `<section class="blk"><h2>${icon('pin')}Tonight</h2><div class="pc tonight"><div class="pin-h"><h3>${esc(h.n)}</h3>${h.loc ? `<span class="loc" lang="${lang}">${esc(h.loc)}</span>` : ''}</div>${h.addr ? `<p class="pbd adr" lang="${lang}">${esc(h.addr)}</p>` : ''}<div class="pact"><a href="${l.nav}" target="_blank" rel="noopener">${icon('nav')}Directions</a><button type="button" class="drv-b" data-drv="${stay}">${icon('car')}Show the driver</button>${h.addr ? `<button type="button" data-copy="${esc(h.addr)}">${icon('copy')}Copy address</button>` : ''}</div></div></section>`; })() : ''}
  ${book.length ? `<section class="blk"><h2>${icon('ticket')}Book ahead</h2><div class="ready"><section>${book.map(b => `<div class="bk"><b>${esc(b.what)}</b><span>${esc([b.lead, b.how].filter(Boolean).join(' · '))}</span></div>`).join('')}</section></div></section>` : ''}
  <section class="blk notesblk"><h2>${icon('note')}Your notes and spending</h2>
    <div class="log">
      <textarea class="notes" id="note" placeholder="Anything to remember about today: confirmation numbers, your friend's address, what you loved…" aria-label="Notes for day ${n}">${esc(notes[d.i] || '')}</textarea>
      <form class="logrow" id="logf"><input type="number" inputmode="decimal" step="any" min="0" id="la" placeholder="Amount" aria-label="Amount" required><select id="lc" aria-label="Currency">${['JPY', 'KRW', 'CNY', 'HKD', 'CAD'].map(c => `<option${c === (CUR[s.c] || 'CAD') ? ' selected' : ''}>${c}</option>`).join('')}</select><input type="text" id="lw" placeholder="What for (optional)" aria-label="What for"><button class="btn sm" type="submit">${icon('plus')}Log it</button></form>
      <ul class="logs" id="logs"></ul>
      <div class="logsum"><span>Logged today vs planned ${money(d.c)}</span><b id="logt"></b></div>
    </div>
    <p class="hint"><button class="btn ghost sm" type="button" id="ics-day">${icon('down')}Add this day to your calendar</button></p>
  </section>
  ${next ? `<a class="tomorrow" href="#/day/${next.n}"><img src="${imgDay(next.n)}" alt="" loading="lazy"><div><span>${next.s !== d.s ? 'Next stop · ' + esc(SK[next.s].n) : 'Tomorrow'} · Day ${next.n} ${icon('right')}</span><b>${esc(next.t)}</b>${next.intro ? `<p>${esc(next.intro.split(/(?<=\.)\s/)[0])}</p>` : ''}</div></a>` : ''}`;
  renderLogs(d);
  document.body.classList.remove('scrolled'); heroIO.disconnect(); heroIO.observe(el.querySelector('.dhero'));
  if (d.i === tIdx) { markNow(d, true); clearInterval(nowTimer); nowTimer = setInterval(() => routeName === 'day' && curDay() === d ? markNow(d) : clearInterval(nowTimer), 60000); }
  loadWx().then(() => {
    const f = wxFor(d.s, date), dd = $('dwx'); if (!f || !dd || routeName !== 'day') return;
    const [ic, txt] = WMO(f.code);
    dd.innerHTML = `<span class="wxchip">${icon(ic)}${f.hi}° / ${f.lo}°</span><small>${txt}${f.pp != null ? ` · ${f.pp}% rain` : ''} · live forecast</small>`;
  });
}
let nowTimer;
function markNow(d, scroll) {
  const { cur, nxt } = nowNext(d), li = $$('#pg-day .scenes > li');
  li.forEach((x, k) => { x.classList.toggle('now', k === cur); x.classList.toggle('next', k === nxt); });
  const r = k => k == null ? '' : `${esc(d.p[k][0])} · ${esc(d.p[k][1]).split(/[.:(]/)[0]}`;
  $('nownext').innerHTML = cur != null ? `Now: ${r(cur)}` : nxt != null ? `Next: ${r(nxt)}` : '';
  if (scroll && li[cur ?? nxt]) setTimeout(() => li[cur ?? nxt].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 600);
}
function renderLogs(d) {
  const L = spend[d.i] || [], ul = $('logs'); if (!ul) return;
  ul.innerHTML = L.map((x, k) => `<li><span>${esc(x.w || 'Spent')}</span><b>${x.a.toLocaleString('en-CA')} ${x.cur} · ${money(x.cad)}<button type="button" data-del="${k}" aria-label="Delete">${icon('x')}</button></b></li>`).join('');
  $('logt').textContent = money(L.reduce((a, x) => a + x.cad, 0));
}
const pgDay = $('pg-day');
rowClicks(pgDay);
pgDay.addEventListener('change', e => {
  const t = e.target.dataset.tick; if (!t) return;
  ticks[t] = e.target.checked; store.set('ticks', ticks);
});
pgDay.addEventListener('input', e => {
  if (e.target.id !== 'note') return;
  notes[curDay().i] = e.target.value; store.set('notes', notes);
});
pgDay.addEventListener('submit', e => {
  if (e.target.id !== 'logf') return;
  e.preventDefault();
  const d = curDay(), a = parseFloat($('la').value), c = $('lc').value; if (!(a > 0)) return;
  (spend[d.i] ||= []).push({ a, cur: c, cad: Math.round(toCad(a, c) * 100) / 100, w: $('lw').value.trim(), t: Date.now() });
  store.set('spend', spend); renderLogs(d); renderActual();
  $('la').value = ''; $('lw').value = ''; $('la').focus(); toast('Logged');
});
pgDay.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.del != null) { const d = curDay(); spend[d.i].splice(+b.dataset.del, 1); store.set('spend', spend); renderLogs(d); renderActual(); }
  else if (b.dataset.drv) openDriver(b.dataset.drv);
  else if (b.dataset.copy) { navigator.clipboard?.writeText(b.dataset.copy).then(() => toast('Address copied'), () => toast(b.dataset.copy)); }
  else if (b.id === 'ics-day') icsDay(curDay());
});
let dayN = 1;
const curDay = () => D[dayN - 1];

function openDriver(id) {
  const p = P[id], r = regionOf(id), dl = $('driver');
  $('drv').innerHTML = `<p class="ask" lang="${LANG[r]}">${esc(DRV[r] || DRV.ca)}</p><p class="nm" lang="${LANG[r]}">${esc(p.loc || p.n)}</p>${p.addr ? `<p class="ad" lang="${LANG[r]}">${esc(p.addr)}</p>` : ''}<p class="en">${esc(p.n)} · ${esc(p.c)}</p>`;
  dl.showModal();
}

/* ---------- calendar ---------- */
function renderCal() {
  const start = dayDate(0), off = (start.getDay() + 6) % 7, first = new Date(start.getFullYear(), start.getMonth(), start.getDate() - off);
  const total = Math.ceil((off + N) / 7) * 7, legDays = {};
  T.legs.forEach(l => { (legDays[l.d] ||= []).push(l.mode); });
  let html = `<div class="wd" aria-hidden="true">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => `<span>${x}</span>`).join('')}</div>`;
  for (let w = 0; w < total / 7; w++) {
    let segs = '', cells = '', c0 = null, sk = null;
    const flush = c1 => { if (sk) { const s = SK[sk]; segs += `<a class="sg" href="#/stop/${sk}" style="grid-column:${c0 + 1}/${c1 + 1}">${glyph(s)}${esc(s.n)}</a>`; } };
    for (let c = 0; c < 7; c++) {
      const dt = new Date(first.getFullYear(), first.getMonth(), first.getDate() + w * 7 + c), i = Math.round((dt - start) / 864e5), d = D[i];
      const k = d ? d.s : null;
      if (k !== sk) { flush(c); c0 = c; sk = k; }
      const mo = dt.getDate() === 1 || (w === 0 && c === off) ? `<span class="mo">${MON[dt.getMonth()].toUpperCase()}</span>` : '';
      if (!d) { cells += `<div class="cd off" aria-hidden="true"><span class="dm">${dt.getDate()}</span></div>`; continue; }
      const lg = (legDays[short(dt)] || []).map(m => icon(m === 'Flight' ? 'plane' : m === 'Ferry' ? 'ferry' : m === 'Bus' ? 'bus' : 'train'));
      cells += `<a class="cd${i === tIdx ? ' now' : ''}" href="#/day/${d.n}" data-i="${i}" aria-label="Day ${d.n}, ${long(dt)}: ${esc(d.t)}, ${esc(SK[k].n)}">
        <img src="${imgDay(d.n)}" alt="" loading="lazy" decoding="async">
        <span class="dm">${dt.getDate()}<small>${WD[dt.getDay()]} · Day ${d.n}</small></span>
        ${lg.length ? `<span class="tr">${lg.slice(0, 2).join('')}</span>` : mo}
        <span class="ti">${esc(d.t)}<small>${esc(SK[k].n)} · ${money(d.c)}</small></span></a>`;
    }
    flush(7);
    html += `<div class="wk"><div class="segs">${segs}</div>${cells}</div>`;
  }
  $('cal').innerHTML = html;
  $('days-sub').textContent = `${long(start)} to ${long(endD)}: ${N} days, ${S.length} stops. Hover a day for a preview, open it for the full day sheet.`;
}
renderCal();
const peek = $('peek');
if (fine) {
  $('cal').addEventListener('mouseover', e => {
    const a = e.target.closest('.cd[data-i]'); if (!a || peek.dataset.i === a.dataset.i) return;
    const d = D[+a.dataset.i], s = SK[d.s];
    peek.dataset.i = a.dataset.i;
    peek.innerHTML = `<div class="pi"><img src="${imgDay(d.n)}" alt="">${glyph(s, 'g')}</div><div class="pt"><em>Day ${d.n} · ${long(dayDate(d.i))} · ${esc(s.n)}</em><b>${esc(d.t)}</b>${d.intro ? `<p>${esc(d.intro)}</p>` : ''}<ol>${d.p.slice(0, 5).map(r => `<li><time>${esc(r[0])}</time><span>${esc(r[1].split(/(?<=[.:])\s/)[0])}</span></li>`).join('')}</ol></div>`;
    peek.hidden = false;
    const r = a.getBoundingClientRect(), w = 340, h = peek.offsetHeight;
    let x = r.right + 12; if (x + w > innerWidth - 12) x = r.left - w - 12;
    let y = Math.min(Math.max(r.top + r.height / 2 - h / 2, 76), innerHeight - h - 12);
    peek.style.left = Math.max(12, x) + 'px'; peek.style.top = y + 'px';
  });
  $('cal').addEventListener('mouseleave', () => { peek.hidden = true; delete peek.dataset.i; });
  $('cal').addEventListener('mouseout', e => { if (!e.relatedTarget || !e.relatedTarget.closest('.cd[data-i]')) { peek.hidden = true; delete peek.dataset.i; } });
}

/* ---------- calendar export ---------- */
const icsEsc = s => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
const icsD = d => iso(d).replace(/-/g, '');
function icsFile(name, events) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//asia2027//guide//EN', 'CALSCALE:GREGORIAN', ...events.flatMap(e => ['BEGIN:VEVENT', `UID:${e.uid}@asia2027`, `DTSTAMP:${stamp}`, ...e.lines, `SUMMARY:${icsEsc(e.sum)}`, `DESCRIPTION:${icsEsc(e.desc || '')}`, e.loc ? `LOCATION:${icsEsc(e.loc)}` : '', 'END:VEVENT'].filter(Boolean)), 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Calendar file downloaded');
}
$('ics-all').onclick = () => icsFile('asia-2027.ics', D.map(d => {
  const dt = dayDate(d.i), nx = dayDate(d.i + 1);
  return { uid: 'd' + d.n, lines: [`DTSTART;VALUE=DATE:${icsD(dt)}`, `DTEND;VALUE=DATE:${icsD(nx)}`], sum: `Day ${d.n} · ${SK[d.s].n}: ${d.t}`, desc: d.p.map(r => `${r[0]}  ${r[1]}`).join('\n'), loc: SK[d.s].n };
}));
function icsDay(d) {
  const dt = dayDate(d.i), ev = [];
  d.p.forEach((r, k) => {
    const m = rowMin(r[0]); if (m == null) return;
    const nm = d.p.slice(k + 1).map(x => rowMin(x[0])).find(x => x != null && x > m) ?? m + 60;
    const t = x => `${icsD(dt)}T${String(Math.floor(x / 60) % 24).padStart(2, '0')}${String(x % 60).padStart(2, '0')}00`;
    const p = r[2] && P[r[2]];
    ev.push({ uid: `d${d.n}-${k}`, lines: [`DTSTART:${t(m)}`, `DTEND:${t(Math.min(nm, 1439))}`], sum: p ? p.n : r[1].slice(0, 60), desc: [r[1], r[3]].filter(Boolean).join('\n'), loc: p ? [p.n, p.addr].filter(Boolean).join(', ') : '' });
  });
  if (!ev.length) { toast('No timed stops on this day'); return; }
  icsFile(`asia-2027-day-${d.n}.ics`, ev);
}

/* ---------- budget ---------- */
const HOT = { Value: .6, Planned: 1, Splurge: 1.7 };
const hotelsBase = S.reduce((a, s) => a + s.rate * s.nt, 0);
const dailyBase = D.reduce((a, d) => a + d.c, 0);
const reg = T.legs.filter(l => !l.inc && l.mode !== 'Train' && l.f !== 'home' && l.t !== 'home').reduce((a, l) => a + (l.cad || 0), 0);
const trainC = T.legs.filter(l => !l.inc && l.mode === 'Train').reduce((a, l) => a + (l.cad || 0), 0);
const prepC = T.prepCost.reduce((a, p) => a + p[1], 0);
const DEF = { fly: 'Economy', hot: 'Planned', day: 100, ext: 0 };
let B = { ...DEF, ...store.get('budget2', {}) };
if (!T.longhaul[B.fly] || !HOT[B.hot]) B = { ...DEF };
function calc(b) {
  const h = hotelsBase * HOT[b.hot], dd = dailyBase * b.day / 100;
  const cats = [['Hotels, ' + nights + ' nights', h], ['Food, sights and local rides', dd], ['Long-haul flights', T.longhaul[b.fly]], ['Regional flights, ferries and transfers', reg], ['Trains', trainC], ['Insurance, eSIM, luggage shipping', prepC]];
  if (b.ext) cats.push(['Shopping and extras', b.ext]);
  return { cats, total: cats.reduce((a, c) => a + c[1], 0) };
}
const plan = calc(DEF).total, CAP = T.cap;
$('ov-stats').innerHTML = `
  <div><dd>${S.length}</dd><dt>stops in ${countries.length} countries</dt></div>
  <div><dd>${nights}</dd><dt>nights, ${flights} flights, ${trains} trains</dt></div>
  <div><dd>${money(plan)}</dd><dt>CAD planned, everything included</dt></div>
  <div class="hl"><dd>${money(CAP - plan)}</dd><dt>CAD of headroom in your ${money(CAP)} guide</dt></div>`;
$('b-cap').textContent = `Budget guide: CAD ${CAP.toLocaleString('en-CA')}`;
$('c-fly').innerHTML = Object.entries(T.longhaul).map(([k, v]) => `<button type="button" data-v="${esc(k)}">${esc(k)}<small>${money(v)}</small></button>`).join('');
$('c-hot').innerHTML = Object.entries(HOT).map(([k, f]) => `<button type="button" data-v="${k}">${k}<small>~${money(hotelsBase * f / nights)}/night</small></button>`).join('');
let shown = 0, anim = 0;
function countTo(v) {
  const from = shown, t0 = performance.now(), id = ++anim;
  const step = t => { if (id !== anim) return; const f = reduce ? 1 : Math.min(1, (t - t0) / 600); shown = from + (v - from) * (1 - (1 - f) ** 4); $('b-total').textContent = money(shown); if (f < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function renderBudget() {
  store.set('budget2', B);
  for (const [id, key] of [['c-fly', 'fly'], ['c-hot', 'hot']]) $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === B[key]));
  $('c-day').value = B.day; $('o-day').textContent = B.day + '%';
  $('c-ext').value = B.ext; $('o-ext').textContent = 'CAD ' + B.ext.toLocaleString('en-CA');
  const { cats, total } = calc(B), over = total > CAP;
  countTo(total);
  $('b-state').textContent = JSON.stringify(B) === JSON.stringify(DEF) ? 'the plan as written' : 'with your changes';
  document.querySelector('#pg-budget .bigsum').classList.toggle('over', over);
  document.querySelector('#pg-budget .meter').classList.toggle('over', over);
  $('b-bar').style.width = Math.min(100, total / CAP * 100) + '%';
  $('b-head').style.width = over ? '0' : (CAP - total) / CAP * 100 + '%';
  $('b-left').innerHTML = over ? `<b style="color:#ff7a66">${money(total - CAP)} over the guide</b>` : `<b>${money(CAP - total)}</b> of headroom`;
  const mx = Math.max(...cats.map(c => c[1]));
  $('b-cats').innerHTML = cats.map(([k, v]) => `<div class="bar"><span>${esc(k)}</span><div class="tr"><i style="width:${v / mx * 100}%"></i></div><b>${money(v)}</b></div>`).join('');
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
function renderActual() {
  const per = S.map(s => [s, s.days.reduce((a, d) => a + d.c, 0), s.days.reduce((a, d) => a + (spend[d.i] || []).reduce((x, y) => x + y.cad, 0), 0)]);
  const tot = per.reduce((a, p) => a + p[2], 0);
  $('a-total').textContent = money(tot);
  if (!tot) { $('a-stops').innerHTML = `<p class="empty">Nothing logged yet. On the trip, open a day sheet and log what you spend; it shows up here against the plan.</p>`; return; }
  const mx = Math.max(...per.map(p => Math.max(p[1], p[2])));
  $('a-stops').innerHTML = per.map(([s, pl, ac]) => `<div class="bar"><span>${esc(s.n)} <small>planned ${money(pl)}</small></span><div class="tr"><i class="act" style="width:${ac / mx * 100}%"></i></div><b>${money(ac)}</b></div>`).join('');
}
renderActual();
const fxLine = () => `Rates assumed: 1 CAD ≈ ¥${Math.round(FX.JPY)} (JPY), ₩${Math.round(FX.KRW).toLocaleString('en-CA')}, ¥${FX.CNY.toFixed(2)} (CNY), HK$${FX.HKD.toFixed(2)}${fxAsOf ? ` (live, ${fxAsOf})` : ''}. There is no tipping anywhere on this route.`;
$('rates-note').textContent = fxLine();

/* ---------- weather page ---------- */
function renderWx() {
  const lo0 = 10, span = 26, pc = t => (t - lo0) / span * 100;
  $('wx').innerHTML = `<div class="wr head"><span>Stop</span><span>Usual low to high, °C</span><span>Rain that month</span><span>Live forecast</span></div>` + S.map(s => `<div class="wr">
    <div class="nm"><b>${esc(s.n)}</b><span>${short(s.in)} – ${short(s.out)} · ${MONL[s.in.getMonth()]}</span></div>
    <div class="temp"><div class="sc"></div><div class="rg" style="left:${pc(s.wx.lo)}%;width:${pc(s.wx.hi) - pc(s.wx.lo)}%"></div>
      <span class="lo" style="left:${pc(s.wx.lo)}%">${s.wx.lo}°</span><span class="hi" style="left:${pc(s.wx.hi)}%">${s.wx.hi}°</span></div>
    <div class="rain"><i style="width:${Math.max(6, Math.min(110, s.wx.mm / 4.5))}px"></i>${s.wx.mm} mm</div>
    <div class="fc" id="fc-${s.k}">${'<div class="sk"></div>'.repeat(7)}</div>
    <p class="wnote">${esc(s.wx.note)}</p></div>`).join('');
  loadWx().then(w => {
    S.forEach(s => {
      const el = $('fc-' + s.k), f = w && w.s[s.k];
      if (!f) { el.innerHTML = `<div class="na">Forecast unavailable offline. It loads next time you are online.</div>`; return; }
      const mine = f.time.map((t, j) => [t, j]).filter(([t]) => t >= iso(s.in) && t < iso(s.out));
      const idx = (mine.length ? mine : f.time.map((t, j) => [t, j]).filter(([t]) => t >= iso(today))).slice(0, 7);
      el.innerHTML = idx.map(([t, j]) => { const [ic, tx] = WMO(f.weather_code[j]), dt = new Date(t + 'T12:00'); return `<div title="${tx}${f.precipitation_probability_max[j] != null ? ', ' + f.precipitation_probability_max[j] + '% rain' : ''}"><span>${mine.length ? short(dt) : WD[dt.getDay()]}</span>${icon(ic)}<b>${Math.round(f.temperature_2m_max[j])}°</b><span>${Math.round(f.temperature_2m_min[j])}°</span></div>`; }).join('');
      el.setAttribute('aria-label', mine.length ? `Forecast for your days in ${s.n}` : `Next seven days in ${s.n} right now`);
    });
    const anyMine = w && S.some(s => w.s[s.k] && w.s[s.k].time.some(t => t >= iso(s.in) && t < iso(s.out)));
    $('wx-note').textContent = `Climate averages are approximate. ${anyMine ? 'Stops within 16 days show the forecast for your actual dates there; others show their next seven days.' : 'Your trip is still beyond the forecast range, so each stop shows its next seven days right now.'} Forecasts by Open-Meteo${w ? `, updated ${new Date(w.t).toLocaleString('en-CA', { hour: 'numeric', minute: '2-digit', month: 'short', day: 'numeric' })}` : ''}.`;
  });
}

/* ---------- bookings ---------- */
let done = store.get('book', {});
const groups = [...T.bookings].sort((a, b) => a.due.localeCompare(b.due));
function renderBook() {
  let all = 0, n = 0;
  $('bk').innerHTML = groups.map(g => {
    const [y, m, d] = g.due.split('-').map(Number), due = new Date(y, m - 1, d), left = Math.round((due - today) / 864e5);
    const finished = g.i.every(x => done[x[0]]);
    const chip = finished ? ['ok', 'All done'] : left < 0 ? ['late', 'Overdue'] : left <= 21 ? ['soon', `Due in ${left} day${left === 1 ? '' : 's'}`] : ['', 'By ' + short(due)];
    return `<li class="tg"><div><h2>${esc(g.w)}</h2><span class="due ${chip[0]}">${chip[1]}</span></div><div class="items">${g.i.map(([id, t, s]) => { all++; if (done[id]) n++;
      return `<label class="chk" for="b-${id}"><input type="checkbox" id="b-${id}" data-id="${id}"${done[id] ? ' checked' : ''}><span>${esc(t)}<small>${esc(s)}</small></span></label>`; }).join('')}</div></li>`;
  }).join('');
  $('bk-n').textContent = `${n}/${all}`; $('bk-bar').style.width = (all ? n / all * 100 : 0) + '%';
}
$('bk').addEventListener('change', e => { const id = e.target.dataset.id; if (!id) return; done[id] = e.target.checked; store.set('book', done); renderBook(); const el = $('b-' + id); if (el) el.focus(); });
renderBook();

/* ---------- prep ---------- */
const cnStops = S.filter(s => s.c === 'China');
if (cnStops.length) { const a = cnStops[0].in, b = cnStops[cnStops.length - 1].out, n = Math.round((b - a) / 864e5) + 1; $('cn-days').textContent = `You use ${n} days (${short(a)} – ${short(b)}).`; }
$('pp-line').textContent = `Your passport should be valid 6 months past ${short(endD)} ${endD.getFullYear()} and have blank pages.`;
$('gtk').innerHTML = (T.gtk || []).map(x => `<li>${esc(x)}</li>`).join('');
let packed = store.get('pack', {});
function renderPack() {
  let a = 0, n = 0;
  $('pk').innerHTML = T.packing.map(([g, items], gi) => `<div><h3>${esc(g)}</h3>${items.map((t, i) => { const id = gi + '-' + i; a++; if (packed[id]) n++; return `<label class="chk" for="p-${id}"><input type="checkbox" id="p-${id}" data-id="${id}"${packed[id] ? ' checked' : ''}><span>${esc(t)}</span></label>`; }).join('')}</div>`).join('');
  $('pk-n').textContent = `${n}/${a}`;
}
$('pk').addEventListener('change', e => { const id = e.target.dataset.id; if (!id) return; packed[id] = e.target.checked; store.set('pack', packed); renderPack(); const el = $('p-' + id); if (el) el.focus(); });
renderPack();
$('ph').innerHTML = T.phrases.map(([c, s, r, m, l], i) => `<button type="button" class="phr" data-i="${i}"><small>${esc(c)}${icon('speaker')}</small><b lang="${l}">${esc(s)}</b><em>${esc(r)}</em><span>${esc(m)}</span></button>`).join('');
$('ph').onclick = e => {
  const b = e.target.closest('.phr'); if (!b || !('speechSynthesis' in window)) return;
  const [, s, , , l] = T.phrases[+b.dataset.i], u = new SpeechSynthesisUtterance(s);
  u.lang = l; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u);
  b.classList.add('say'); setTimeout(() => b.classList.remove('say'), 1400);
};
const FXN = { CAD: 'Canadian dollar', JPY: 'Japanese yen', KRW: 'Korean won', CNY: 'Chinese yuan', HKD: 'Hong Kong dollar' };
$('fx-c').innerHTML = Object.keys(T.fx).map(k => `<option value="${k}"${k === 'JPY' ? ' selected' : ''}>${k}</option>`).join('');
function renderFx() {
  const a = parseFloat($('fx-a').value) || 0, c = $('fx-c').value, cad = toCad(a, c);
  $('fx-o').innerHTML = Object.keys(T.fx).filter(k => k !== c).map(k => `<div><span>${FXN[k]}</span><b>${(cad * (k === 'CAD' ? 1 : FX[k])).toLocaleString('en-CA', { maximumFractionDigits: k === 'CAD' || k === 'CNY' || k === 'HKD' ? 2 : 0 })}</b></div>`).join('');
  $('fx-src').textContent = fxAsOf ? `live rates, ${fxAsOf}` : 'planning rates';
  $('rates-note').textContent = fxLine();
}
$('fx-a').oninput = renderFx; $('fx-c').onchange = renderFx;
renderFx();

/* credits */
$('credits').innerHTML = Object.entries(CR).map(([, c]) => `<li><a href="${esc(c.u)}">${esc(c.t)}</a>, ${esc(c.a)}, ${esc(c.l)}</li>`).join('');

/* ---------- tour ---------- */
const steps = [{ k: 'home' }, ...S.map(s => ({ k: s.k })), { k: 'end' }];
const HOLD = 5200;
let tStep = 0, tRun = 0, tTimer = null, tPaused = false;
$('tprog').innerHTML = steps.map(() => '<i><b></b></i>').join('');
function card(st) {
  const out = T.legs[0], back = T.legs[T.legs.length - 1];
  if (st.k === 'home') return `<div class="ph"><img src="${imgDay(1)}" alt=""></div><div class="tx"><span class="when">Day 1 · ${long(dayDate(0))}</span><h3>Montreal → ${esc(S[0].n)}</h3><p>${esc(out.r)}, about ${esc(out.dur)}. The adventure starts over the top of the world.</p></div>`;
  if (st.k === 'end') return `<div class="ph"><img src="${imgDay(N)}" alt=""></div><div class="tx"><span class="when">Day ${N} · ${long(endD)}</span><h3>Home to Montreal</h3><p>${S.length} stops, ${nights} nights, ${countries.length} countries and a lot of dumplings. ${esc(back.r)}.</p><button class="go" type="button" data-go="#/days">See every day ${icon('right')}</button></div>`;
  const s = SK[st.k];
  return `<div class="ph"><img src="img/s-${s.k}.jpg" alt="">${glyph(s)}</div><div class="tx"><span class="when">${short(s.in)} – ${short(s.out)} · ${s.nt} night${s.nt > 1 ? 's' : ''}</span><h3>${esc(s.n)}</h3><p>${esc(s.why)}</p><button class="go" type="button" data-go="#/stop/${s.k}">See the days ${icon('right')}</button></div>`;
}
function prog(i, run) {
  [...$('tprog').children].forEach((el, j) => { el.className = j < i ? 'done' : ''; const b = el.firstChild; b.style.transition = 'none'; b.style.width = j < i ? '100%' : '0'; });
  if (run) { const b = $('tprog').children[i].firstChild; void b.offsetWidth; b.style.transition = `width ${HOLD}ms linear`; b.style.width = '100%'; }
}
function go(i) {
  i = Math.max(0, Math.min(steps.length - 1, i)); tStep = i;
  const run = ++tRun; clearTimeout(tTimer);
  const st = steps[i], tc = $('tcard');
  tc.innerHTML = card(st); tc.style.animation = 'none'; void tc.offsetWidth; tc.style.animation = '';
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
    tTimer = setTimeout(() => { if (run === tRun && touring && !tPaused && i < steps.length - 1) go(i + 1); }, HOLD);
  });
}
function startTour() {
  if (routeName !== 'overview' && routeName !== 'stop') { location.hash = '#/'; }
  touring = true; tPaused = false; $('t-pause').textContent = 'Pause';
  document.body.classList.add('touring'); $('tour').hidden = false;
  if (map) setTimeout(() => { map.resize(); go(0); }, 80); else go(0);
}
function stopTour(target) {
  touring = false; tRun++; clearTimeout(tTimer);
  document.body.classList.remove('touring'); $('tour').hidden = true;
  if (map) { map.stop(); setTimeout(() => { map.resize(); if (!target) applyFocus(cur); }, 60); }
  if (target) setTimeout(() => { if (location.hash === target) route(); else location.hash = target; }, 80);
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

/* ---------- search palette ---------- */
const PAGES = [['overview', 'Overview', 'The route and every stop', 'route', '#/'], ['days', 'Every day', 'The calendar', 'cal', '#/days'], ['budget', 'Budget studio', 'Plan and actual spending', 'wallet', '#/budget'], ['weather', 'Weather', 'Climate and live forecasts', 'partly', '#/weather'], ['book', 'What to book', 'Booking timeline', 'ticket', '#/book'], ['prep', 'Before you go', 'Entry, money, phone, packing, phrases', 'bag', '#/prep']];
const IDX = [
  ...PAGES.map(p => ({ t: p[1], s: p[2], ic: p[3], h: p[4], k: 'Page', q: (p[1] + ' ' + p[2]).toLowerCase() })),
  ...S.map(s => ({ t: s.n, s: `${short(s.in)} – ${short(s.out)} · ${s.nt} nights`, ic: 'pin', h: '#/stop/' + s.k, k: 'Stop', q: (s.n + ' ' + s.g + ' ' + s.c).toLowerCase() })),
  ...D.map(d => ({ t: `Day ${d.n}: ${d.t}`, s: `${long(dayDate(d.i))} · ${SK[d.s].n}`, ic: 'cal', h: '#/day/' + d.n, k: 'Day', q: (`day ${d.n} ${d.t} ${SK[d.s].n} ${long(dayDate(d.i))} ` + d.p.map(r => r[1]).join(' ') + ' ' + (d.food || []).map(f => f.n + ' ' + f.what).join(' ')).toLowerCase() })),
  ...Object.keys(placeStop).map(id => { const d = D.find(x => x.pl.includes(id)); return { t: P[id].n, s: `${P[id].c} · Day ${d.n}`, ic: P[id].h ? 'bag' : 'pin', h: '#/day/' + d.n, place: id, k: 'Place', q: (P[id].n + ' ' + (P[id].loc || '') + ' ' + P[id].c).toLowerCase() }; })
];
let palSel = 0, palRes = [];
function palRender() {
  const q = $('pal-q').value.trim().toLowerCase(), toks = q.split(/\s+/).filter(Boolean);
  const todayHit = tIdx >= 0 && tIdx < N ? [{ t: `Today · Day ${tIdx + 1}`, s: D[tIdx].t, ic: 'sun', h: '#/day/' + (tIdx + 1), k: 'Now' }] : [];
  palRes = toks.length ? IDX.filter(x => toks.every(t => x.q.includes(t))).sort((a, b) => (b.t.toLowerCase().startsWith(toks[0]) - a.t.toLowerCase().startsWith(toks[0]))).slice(0, 40) : [...todayHit, ...IDX.slice(0, 6 + S.length)];
  palSel = 0;
  $('pal-r').innerHTML = palRes.length ? palRes.map((x, i) => `<li role="option" id="po-${i}" aria-selected="${i === 0}" data-i="${i}"><span class="ic">${icon(x.ic)}</span><div><b>${esc(x.t)}</b><span>${esc(x.s)}</span></div><em>${x.k}</em></li>`).join('') : `<li class="none">Nothing matches “${esc(q)}”.</li>`;
}
function palGo(i) {
  const x = palRes[i]; if (!x) return;
  $('palette').close();
  pendingPlace = x.place || null;
  if (location.hash === x.h) route(); else location.hash = x.h;
}
let pendingPlace = null;
function palOpen() { const d = $('palette'); if (d.open) return; $('pal-q').value = ''; palRender(); d.showModal(); $('pal-q').focus(); }
$('search-btn').onclick = palOpen;
$('pal-q').oninput = palRender;
$('pal-q').onkeydown = e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); palSel = Math.max(0, Math.min(palRes.length - 1, palSel + (e.key === 'ArrowDown' ? 1 : -1)));
    $$('#pal-r li[role=option]').forEach((li, i) => li.setAttribute('aria-selected', i === palSel));
    const el = $('po-' + palSel); if (el) el.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter') { e.preventDefault(); palGo(palSel); }
};
$('pal-r').onclick = e => { const li = e.target.closest('li[data-i]'); if (li) palGo(+li.dataset.i); };
$('palette').addEventListener('click', e => { if (e.target === $('palette')) $('palette').close(); });
$('driver').addEventListener('click', e => { if (e.target === $('driver')) $('driver').close(); });

addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palOpen(); return; }
  if (touring) {
    if (e.key === 'Escape') stopTour();
    else if (e.key === 'ArrowRight') go(tStep + 1);
    else if (e.key === 'ArrowLeft') go(tStep - 1);
    else if (e.key === ' ') { e.preventDefault(); $('t-pause').click(); }
    return;
  }
  if (typing || document.querySelector('dialog[open]')) return;
  if (e.key === '/') { e.preventDefault(); palOpen(); }
  else if (routeName === 'day' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.metaKey && !e.altKey) {
    const n = dayN + (e.key === 'ArrowRight' ? 1 : -1); if (n >= 1 && n <= N) location.hash = '#/day/' + n;
  }
});

/* ---------- router ---------- */
const SPLIT = new Set(['overview', 'stop', 'day']);
const scrollMem = {};
function parse() {
  const h = location.hash;
  let m;
  if ((m = h.match(/^#\/day\/(\d+)/))) return { r: 'day', n: Math.max(1, Math.min(N, +m[1])) };
  if ((m = h.match(/^#\/stop\/(\w+)/)) && SK[m[1]]) return { r: 'stop', k: m[1] };
  if ((m = h.match(/^#\/(days|budget|weather|book|prep)\b/))) return { r: m[1] };
  if ((m = h.match(/^#d(\d+)$/))) return { r: 'day', n: Math.max(1, Math.min(N, +m[1])) };
  if ((m = h.match(/^#(budget|weather|book|prep)$/))) return { r: m[1] };
  if (h === '#days' || h === '#route') return { r: 'overview' };
  if (SK[h.slice(1)]) return { r: 'stop', k: h.slice(1) };
  return { r: 'overview' };
}
function moveInk(r) {
  const a = $$('#tabs a').find(x => x.dataset.r === r), ink = $('tab-ink');
  $$('#tabs a').forEach(x => x.removeAttribute('aria-current'));
  if (a) a.setAttribute('aria-current', 'page');
  if (!a) { ink.style.width = '0'; return; }
  ink.style.width = a.offsetWidth + 'px'; ink.style.transform = `translateX(${a.offsetLeft}px)`;
}
let lastKey = null, firstRoute = true;
function route() {
  const p = parse(), key = location.hash || '#/';
  if (lastKey) scrollMem[lastKey] = scrollY;
  const swap = () => {
    routeName = p.r;
    document.body.className = document.body.className.replace(/\br-\w+/g, '').trim() + ' r-' + p.r;
    const split = SPLIT.has(p.r);
    $('split').hidden = !split;
    $('pg-overview').hidden = !(p.r === 'overview' || p.r === 'stop');
    $('pg-day').hidden = p.r !== 'day';
    for (const k of ['days', 'budget', 'weather', 'book', 'prep']) $('pg-' + k).hidden = p.r !== k;
    peek.hidden = true;
    moveInk(p.r === 'day' ? 'days' : p.r === 'stop' ? 'overview' : p.r);
    if (p.r === 'day') { dayN = p.n; renderDay(p.n); document.title = `Day ${p.n} · ${D[p.n - 1].t} · ${T.name || 'Asia 2027'}`; }
    else document.title = (p.r === 'overview' || p.r === 'stop' ? '' : PAGES.find(x => x[0] === p.r)[1] + ' · ') + (T.name || 'Asia 2027');
    if (p.r === 'weather') renderWx();
    if (map && split) map.resize();
    if (p.r === 'stop') { const el = $(p.k); el && el.scrollIntoView({ behavior: 'auto' }); applyFocus('stop:' + p.k, true); }
    else if (p.r === 'day') {
      scrollTo(0, 0);
      if (pendingPlace) { const pl = pendingPlace; pendingPlace = null; setTimeout(() => { const sc = document.querySelector(`#pg-day .scene[data-place="${pl}"]`); if (sc) sc.scrollIntoView({ block: 'center' }); }, 60); }
      else applyFocus('day:' + (p.n - 1), firstRoute);
    } else if (p.r === 'overview') { scrollTo(0, scrollMem[key] || 0); if (!scrollMem[key]) applyFocus('all', firstRoute); }
    else scrollTo(0, 0);
    if (!firstRoute && !split) $('main').focus({ preventScroll: true });
    firstRoute = false;
  };
  lastKey = key;
  if (document.startViewTransition && !reduce && !firstRoute) { const vt = document.startViewTransition(swap); vt.ready.catch(() => {}); vt.finished.catch(() => {}); } else swap();
}
addEventListener('hashchange', route);
addEventListener('resize', () => moveInk(routeName === 'day' ? 'days' : routeName === 'stop' ? 'overview' : routeName));
route();
document.fonts && document.fonts.ready.then(() => moveInk(routeName === 'day' ? 'days' : routeName === 'stop' ? 'overview' : routeName));
loadFx();

/* ---------- offline ---------- */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    if (!store.get('offlineSaid', false)) reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'activated') { store.set('offlineSaid', true); toast('Saved for offline use'); } }); });
  }).catch(() => {});
}
})();
