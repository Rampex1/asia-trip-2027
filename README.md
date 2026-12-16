# Tokyo → Hong Kong, 25 May – 24 June 2027

A private, static travel-guide site. No build step, no login, no API keys.

## Open it
- Double-click `index.html`, or run `python3 -m http.server` here and visit http://localhost:8000
- The map and fonts need internet; everything else works offline.

## Put it on your phone
Any static host works. With GitHub Pages: push this folder to a repo, then
Settings → Pages → Deploy from branch → `main` / root.

## Edit the plan
All content lives in `data/trip.js` (stops, days, places, legs, bookings, packing, phrases).
`data/geo.js` holds verified coordinates that override the rough ones in `trip.js`.
Photos are in `img/` (credits in `data/credits.js`, shown in the page footer).
