# Review feedback (to apply after the walkthrough)

## 1. Opening screen and map
- Overall good. Dates (25 May – 24 Jun) fine for now, may change later — keep them easy to edit.
- Rename the trip: drop "Tokyo → Hong Kong" / "Thirty days from Tokyo to Hong Kong" everywhere (brand, <title>, headline, meta). Only Tokyo and Hong Kong are required, the order isn't fixed. Use a neutral name like "Asia trip" (Claude picks it).
- Description, stats, hotels, budget numbers: fine.
- Big one: stop putting everything on one infinitely scrolling page. Split into pages (decided in section 2):
  - Page 1 = intro + Route + Days, with the map following along (as now).
  - Budget, Weather, Book, Prep (and the rest) each move to their own separate page.
  - Keep the current design.
- **Nav bar (decided during §4):** replace "Route · Days · Budget · Weather · Book · Prep" with:
  1. **Overview** = page 1: current header/intro + route + day cards (+ map following along).
  2. **Days** = a "mega calendar" of the whole trip. Hover a day for a preview; click it for the detailed day view (§3).
  3. Budget · Weather · Book · Prep = one page each.
  - The day detail view can be opened from both places: the calendar on the Days page, and the day cards on Overview.

## 2. Route
- Fine as is: horizontal-scrolling ribbon, stops, order, nights. Stays on page 1 with Days. User may change stops/order later.
- Hakone: 1 night feels rushed. DECIDED: 2 nights in Hakone, Tokyo stays at 5 — add the day, don't take it from elsewhere. Day 2 = slow onsen morning + Old Tokaido cedar trail / Pola Museum, or a Kawaguchiko Fuji day.

## 3. Day-by-day plans
- **Re-do the night allocation with a real analysis, not arbitrary numbers.** Rule: a stop gets as many days as it has *distinct* full days of things to do (different areas or styles: e.g. Shibuya day, Asakusa day, Kamakura day…). Keep adding days while each one is genuinely different; stop as soon as days would start repeating. Big cities get more, nature stops can stay short (~2 nights) if the scenery is covered.
- Hakone: research it properly. 2 nights unless there really isn't a second distinct day (see §2).
- Tokyo: length up to Claude, set by the rule above. MUST include at least one day in Chiba (the user has a friend there), counted as part of Tokyo.
- Chengdu: 2 nights is too few for a city that big. Re-assess.
- Hong Kong: 5 days (up from 3).
- All other stops: user doesn't mind, apply the rule. Total length grows to fit (see General).
- Day cards are fine as an overview. ADD a click-through **day detail view** for every day, designed by Claude ("your job is to impress me"; goal = know what you'll actually see and get excited). Ideas: a map of just that day's route with the stops in order and the walking/transit legs between them; for each place, a photo plus 2–3 lines on what it is, what you'll see, why it's worth it, how long to spend, and the best time to go; food picks with what to order; practical bits (tickets, opening hours, prices); how long the day takes overall. Should feel like a premium travel-agency day sheet.
  - **Purpose (clarified in §5):** it must be usable *on the day itself* as the only thing you need. Open it in the morning and everything is there: exact order, times, how to get from A to B (line/exit/duration/cost), addresses tappable into the local map app, tickets to have ready, what to order, backups if it rains or something is closed, and the forecast when it's available.

## 4. Budget studio
- Looks good overall.
- Long-haul flight default → **Economy** (DEF.fly in js/app.js; user will realistically fly economy). Recompute the stats and cap after this change.

## 5. Weather
- Own tab. Design is good; keep the climate-average rows.
- ADD a **live 7-day forecast per city** that refreshes itself on each visit, so it becomes the real forecast as the trip gets close. Plan: Open-Meteo forecast API (free, no key, CORS ok), fetched client-side using each stop's coordinates. Display is Claude's call (inline strip under each row, or on hover/expand). Fail quietly offline. Also show it in the day detail view when a day falls within the forecast window.

## 6. Booking timeline
- Good as is. Own page. (Regenerate its items after the route/night changes: new dates, Hakone 2 nights, HK 5 nights, Chiba, etc.)

## 7. Before you go (prep, packing, phrases)
- Looks good. Own page.

## 8. Fine print and credits

## General
- **User's overall grade: 90/100. Goal: take it to 100.** Claude has full control to invent features the user hasn't thought of ("make it crazy", "as seamless as possible"). Go beyond the list above.
- **UI grade: 85/100.** Make the UI "crazy" — the polish you'd see from a $1B company. Big visual upgrade across every page, not just new features.
- Trip length is NOT fixed at 30 days. It can grow (31, 32… up to ~2 months) whenever that makes the trip better. Don't squeeze stops to fit a fixed length. Update every hardcoded "30 days" / "Thirty days" / night count to come from the data.
- Budget cap is no longer a hard constraint: "put whatever cap you want". Claude's call: keep `cap` in trip.js as a soft guide, set it once the final length is known (comfortable plan + ~15% headroom), and reword "left under your $20k cap" so it reads as a guide, not a limit.

---

## Status (16 Dec 2026): applied
- Renamed the trip to "Asia 2027", with no fixed city order anywhere. Every date comes from `start` in data/trip.js.
- Split into pages: Overview, Days (calendar), the day sheet, Budget, Weather, Book and Prep.
- Lengthened the trip to 46 days. Nights per stop: Tokyo 7 (including a Chiba day), Hakone 2, Kyoto 4, Osaka 3, Seoul 5, Shanghai 4, Zhangjiajie 3, Chongqing 4, Chengdu 4, Yangshuo 3, Hong Kong 5 (with a day in Macau).
- Budget defaults to Economy. The budget guide is CAD 26,000 against a plan of about CAD 22,700.
- Day sheets now have a timed plan with transit details, place cards, map links, a driver card, food, plan B, a checklist, notes and a spending log.
- Weather shows the climate averages plus a live 7-day forecast per stop.
