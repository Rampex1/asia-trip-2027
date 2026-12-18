# Development

A static travel guide for a 46-day trip through Japan, Korea, mainland China, Hong Kong and Macau (25 May – 9 Jul 2027). No build step, no login, no API keys.

See also [PRODUCT.md](../PRODUCT.md) (who it is for), [DESIGN.md](../DESIGN.md) (design system) and [FEEDBACK.md](../FEEDBACK.md).

## Open it
- Run `python3 -m http.server` in the repo root and visit http://localhost:8000 (double-clicking `index.html` works too, minus offline mode).
- The map, fonts, live forecasts and live exchange rates need internet. Everything else works offline once the site has been opened over http(s).

## Pages
- **Overview** (`#/`): the route, every stop and day card, with a 3D map that follows you.
- **Days** (`#/days`): the whole trip as a calendar. Hover for a preview; click for the day sheet.
- **Day sheet** (`#/day/12`): built to be the only thing you need on the day. It has the plan in order with how to get between places, what each place is, hours, tickets, a "Show the driver" card in the local language, food orders, plan B, notes, a spending log and a calendar export. Scrolling flies the map from scene to scene. ← and → move between days.
- **Budget** (`#/budget`), **Weather** (`#/weather`, live 7-day forecasts from Open-Meteo), **Book** (`#/book`), **Prep** (`#/prep`).
- Press ⌘K or `/` anywhere to search days, places and food.

## Put it on your phone
Any static host works. With GitHub Pages: push this folder, then Settings → Pages → Deploy from branch → `main` / root. Open it on the phone, then use Share → Add to Home Screen. The service worker (`sw.js`) saves the app and every photo for offline use.

## Edit the plan
All content lives in `data/trip.js`:
- `start` is the date of day 1. Every date in the guide comes from it.
- `stops` sets the nights at each stop.
- `days` holds the plan rows, each `[time, what, placeId, how to get there]`, plus `food`, `rain`, `bring` and `book`.
- `places` holds names, local script, address, hours, tickets and tips.
- `legs` holds flights and trains. A leg marked `inc` is already counted in its day's cost.

`data/geo.js` holds verified coordinates that override `trip.js`. Day photos are `img/dN.jpg`, place photos are `img/p/<id>.jpg`, and credits are in `data/credits.js` (shown in the footer). Add a `?today=2027-06-05` query to preview the "today" view.

## Icons
`logo.svg` (repo root) and `img/icon.svg` (favicon, manifest) are the same artwork. `img/icon-180.png`, `img/icon-192.png` and `img/icon-512.png` are renders of it at those sizes.
