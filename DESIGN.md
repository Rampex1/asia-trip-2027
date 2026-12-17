---
name: Asia 2027
description: A night-time flight across a lit map; every page is a lens on the same route.
colors:
  vermilion: "#f0492f"
  vermilion-fill: "#d4361f"
  vermilion-deep: "#bf2e18"
  sodium: "#ffcf3f"
  lacquer: "#0d0a09"
  lacquer-raised: "#120e0d"
  soy-sheet: "#161110"
  soy-card: "#1c1614"
  soy-card-hi: "#231b19"
  hairline: "#2c2320"
  hairline-strong: "#3e312c"
  rice-ink: "#f6eee9"
  rice-ink-soft: "#e2d5cd"
  ash: "#ac9c93"
  ash-dim: "#86766d"
  rain-blue: "#6fb3e0"
  jade-ok: "#8fdcaa"
  over-coral: "#ff7a66"
  sun-ink: "#1a1312"
  paper: "#fbf7f3"
typography:
  display:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "clamp(40px, 4.5vw, 70px)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "clamp(30px, 3.2vw, 44px)"
    fontWeight: 900
    lineHeight: 1.06
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 900
    lineHeight: 1.06
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.35
  glyph:
    fontFamily: "Noto Sans JP, Noto Sans SC, Noto Sans TC, Noto Sans KR, Zen Kaku Gothic New"
    fontSize: "clamp(64px, 7.5vw, 124px)"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "0em"
  numeral:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "clamp(48px, 7vw, 96px)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
rounded:
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "24px"
  pill: "999px"
spacing:
  gutter: "clamp(20px, 4vw, 56px)"
  header: "64px"
  header-mobile: "56px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "34px"
components:
  button-primary:
    backgroundColor: "{colors.vermilion-fill}"
    textColor: "{colors.rice-ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.vermilion-deep}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.rice-ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  action-pill:
    backgroundColor: "{colors.lacquer-raised}"
    textColor: "{colors.rice-ink-soft}"
    rounded: "{rounded.pill}"
    padding: "0 13px"
    height: "38px"
  action-pill-driver:
    backgroundColor: "{colors.sodium}"
    textColor: "{colors.sun-ink}"
    rounded: "{rounded.pill}"
  tab-active:
    backgroundColor: "{colors.vermilion-fill}"
    textColor: "{colors.rice-ink}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  sheet-card:
    backgroundColor: "{colors.soy-card}"
    rounded: "{rounded.lg}"
    padding: "16px 18px"
  input:
    backgroundColor: "{colors.lacquer}"
    textColor: "{colors.rice-ink}"
    rounded: "{rounded.md}"
    height: "44px"
    padding: "0 12px"
---

# Design System: Asia 2027

## Overview

**Creative North Star: "The Night Flight"**

The guide is one route seen through different lenses. A lacquer-black ground warmed toward soy brown carries a lit 3D map, real photographs that act as light sources, and huge local-script glyphs that name each city in its own writing. Everything is a sheet of hairline-separated information over the night, not a stack of floating tiles. Density is high but calm: tabular numerals, short lines, one action colour.

Two colours speak. Vermilion is the route and the action; sodium-lamp yellow is the traveller's present tense (now, today, you). Everything else is ink on lacquer. Motion is exponential ease-out (`cubic-bezier(.16,1,.3,1)`), page changes use cross-document view transitions, and nothing is hidden behind a reveal.

**Key Characteristics:**
- Dark warm ground; no light theme except the driver card and print.
- One type family (Zen Kaku Gothic New) at heavy weights; Noto CJK glyphs as the display voice.
- Full-bleed photos under dark gradients; text sits on the photo's dark end.
- Hairlines (1px) and tonal steps do the structuring; shadows are only ambient lift.
- Pills for every control; generous radii for cards.

## Colors

A near-monochrome night palette with one hot accent and one lamp.

### Primary
- **Torii Vermilion** (`vermilion`): the route line, map markers, scene times, section icons, list markers, focus of hover borders, the budget figure. The text-and-line form of the accent.
- **Vermilion Fill** (`vermilion-fill`): solid fills: primary buttons, the active tab ink, scene number pins, checked boxes. Hover deepens to `vermilion-deep`.
- Translucent vermilion (`rgba(240,73,47,.14)` and `.35` borders) for the "Open day" pill and the selected day card.

### Secondary
- **Sodium Lamp** (`sodium`): now/today/you only. Today's card on the overview, the today cell on the calendar, the current map marker and pin, the active scene's pin, the Now/Next line in the day nav, the Now tag, the live countdown, the keyboard focus ring, the "Show the driver" action. Text on sodium is `sun-ink`.

### Tertiary
- **Rain Blue** (`rain-blue`): precipitation bars and the rain icon in Plan B. Nowhere else.
- **Jade** (`jade-ok`): "on track" booking status only.
- **Over Coral** (`over-coral`): budget over-run (figure and meter).

### Neutral
- **Lacquer** (`lacquer`): page ground, header glass base (82–97% alpha), input wells.
- **Lacquer Raised / Soy Sheet / Soy Card / Soy Card Hi**: the four tonal steps of surfaces, darkest to lightest: fact grids, sheets, cards, selected palette row.
- **Hairline / Hairline Strong**: 1px dividers and card borders; the strong step for inputs, ghost buttons, dashed rules, the scene spine.
- **Rice Ink / Rice Ink Soft**: headings and body; secondary prose.
- **Ash / Ash Dim**: labels, meta, captions; off-trip calendar days.
- **Paper** (`paper`): the driver card only, a light sheet so a taxi driver can read it in daylight, with a deeper vermilion (`#b8281a`) for the destination name.

### Named Rules
**The One Route Rule.** Vermilion is the only action and route colour. No second brand hue, no blue links.

**The Lamp Rule.** Sodium means "now, today, you". If an element is not about the traveller's present moment or position, it is not yellow.

## Typography

**Display Font:** Zen Kaku Gothic New (with system-ui, -apple-system, sans-serif)
**Body Font:** Zen Kaku Gothic New, same stack
**Glyph Font:** Noto Sans JP / SC / TC / KR at 900, selected by the element's `lang`

**Character:** One Japanese grotesque at 900 for every heading gives the guide a single, confident voice; the city glyph in its own script is the only decorative type, and it is real text, not an image.

### Hierarchy
- **Display** (900, clamp 40–70px, lh 1, -0.035em): overview title, day-sheet title (clamp 36–66px), tool-page titles (clamp 40–72px). Max ~15ch.
- **Headline** (900, clamp 30–44px, lh 1.06): section heads on Overview; stop titles on covers (34–56px).
- **Title** (900, 20–22px): card titles, block heads on the day sheet (22px with a vermilion icon).
- **Body** (400, 16px, lh 1.6): prose; lead paragraphs 17–19.5px at lh 1.62, max 34em.
- **Label** (700, 12–13.5px): fact keys, chips, pills, nav. Sentence case, never uppercase, no tracking.
- **Glyph** (900, lh 0.92): city names in local script, 40px on ribbons up to 132px on stop covers; white with a soft text-shadow over photos.
- **Numeral** (900, tabular): the budget sum (48–96px), stats (26–38px), day numbers. Every number on the site is `tabular-nums`.

### Named Rules
**The Tabular Rule.** Times, prices, temperatures, counts and dates are always tabular numerals.

**The Native Script Rule.** A place's local-script name is set in the matching Noto face with the correct `lang`; never romanised into the glyph slot.

## Layout

- **Split map-and-sheet** (Overview, Day): a 46/54 grid. Left column is the sheet (container query context); right is the sticky map at `100dvh - header`. Below 1000px it stacks: map becomes a sticky band (42dvh; 30dvh on a day sheet; 18dvh once the day sheet has scrolled past the hero; full screen when enlarged).
- **Full-width tool pages** (Days, Budget, Weather, Book, Prep): band padding clamp(44–96px) vertical, max(20px, 5vw) sides, content capped at 1280px.
- **Gutter**: `clamp(20px,4vw,56px)` for sheet content.
- **Header**: 64px sticky glass bar (56px on mobile). Below 860px the tabs become a floating bottom bar, icon over label, and the body reserves 84px.
- **Day nav**: a sticky glass strip under the header carrying prev / Day n of N with date and the Now/Next line / next. On mobile the date is dropped first.
- **Rhythm**: 8 / 12 / 16px gaps inside components, 34px between day-sheet blocks, 44px between overview sections.
- **Calendar**: 7-column week wall with stop segments above each week; 2 columns below 900px, 1 below 420px.
- **Day sheet order**: hero, glance facts, the scene timeline, Tonight (hotel), Book ahead, food, Plan B, log, notes, tomorrow.

## Elevation & Depth

Depth comes from tone, glass and light, not from shadows. Surfaces step up through the four soy tones; overlays (header, day nav, map labels, popovers, tour card) are translucent lacquer with `backdrop-filter: blur(10–20px)`. Photographs are the brightest things on screen and are always darkened by a gradient toward lacquer at the text end.

### Shadow Vocabulary
- **Ambient lift** (`0 10px 24px -12px rgba(0,0,0,.7)`): primary buttons; deepens on hover.
- **Card focus** (`0 24px 60px -20px rgba(0,0,0,.6)` plus a 1px vermilion ring): the selected day card.
- **Overlay** (`0 30px 70–100px rgba(0,0,0,.6–.9)`): peek, tour card, palette, driver card.
- **Halo rings** (`0 0 0 6–8px` at 25% of vermilion or sodium): map markers. Spread-only rings also cut the scene spine around pins (`0 0 0 5px` lacquer).

### Named Rules
**The Flat Sheet Rule.** Sheets sit flat on the night; only floating things (overlays, dialogs, buttons) cast shadow, and always soft and downward, never offset.

## Shapes

Round and soft. Every control is a full pill (999px): buttons, tabs, chips, map controls, action pills, status badges. Cards use 16–22px (`lg` 18px is the default sheet card; the day card 22px, the tomorrow card 24px, the driver card 28px). Inputs and inner rows 12px; checkboxes 7px; calendar stop segments 8px. Map pins are teardrops (50% 50% 50% 4px, rotated −45°). Fact grids are built as a 1px gap over a hairline-coloured background, giving hairline cells inside one rounded frame. Dashed hairlines mark secondary or empty things: the "how to get there" note, footers of day cards, off-trip calendar days, empty states.

## Components

### Buttons
- **Shape:** full pill, 48px tall (40px `sm`).
- **Primary:** vermilion fill, white text, 700/16px, ambient lift. Hover: deeper vermilion, rise 1px; active scales to .98.
- **Ghost:** transparent with strong hairline; hover border to rice-ink-soft.
- **Icon button / map control:** 40px pill, card or glass background, hairline border.

### Action pills
The row of on-the-day actions under a place (Directions, Show the driver, Copy address). 38px pills, raised lacquer, strong hairline, 13.5px/700 with a 16px stroke icon. "Show the driver" is the one sodium-filled pill.

### Tabs
A pill track with a sliding vermilion ink that moves with `transform` on the 0.5s house ease. Active label is white. Mobile: floating bottom bar with 16px-radius ink.

### Cards / Containers
- **Sheet card:** soy-card, 1px hairline, 18px radius, 16px × 18px padding. Used for ready lists, food, Plan B, log, Tonight.
- **Place card:** a 16:8 photo top with the local name over a gradient, title row, facts in a 2-column hairline-topped grid, action pills. When its scene is active the border turns sodium at 45%.
- **Day card / calendar cell:** photo-backed, number in vermilion (day card) or rice-ink (calendar), today ringed in sodium.

### Inputs / Fields
Lacquer wells, strong hairline, 12px radius, 44px min height, 16px text. Checkboxes are custom 22px squares (7px radius) that fill vermilion with an animated tick; checked text strikes through in vermilion. Focus everywhere is a 2px sodium outline, offset 3px.

### Navigation
Sticky glass header (brand mark, tabs, tools) and, on the day sheet, a sticky glass day nav. The day nav centre line is the date and stop; under it the sodium Now/Next line appears only on today's sheet.

### Scene timeline (signature)
Each scene is a 72px time column (44px on mobile) and a body. A 2px hairline spine connects scene pins. Times are vermilion 900. Scrolling a scene into view flies the map to it and turns its pin sodium. On today's sheet the current and next scenes take sodium times; the current scene's pin gets a sodium double ring and its text a small "Now" pill.

### Map markers
Stop markers are vermilion dots with a white 3px ring and a pill label; the current stop turns sodium. Day pins are numbered vermilion teardrops (hotel pins dark); pins that overlap at the current zoom are grouped into one.

### Driver card
A light paper dialog (28px radius) that shows a destination in local script at up to 64px in deep vermilion, for showing a taxi driver. The only light surface in the system.

## Imagery and provenance

Every raster photo in `img/` and `img/p/` is a Wikimedia Commons image. Source URL, author and licence for each live in `data/credits.js` (`window.CREDITS`), keyed by filename stem for day and stop images (`d14`, `s-tyo`) and by `p-` plus stem for place images (`p-akiba`). The footer lists them all under a disclosure. Adding a photo means adding its credits entry in the same change; no metadata is embedded in the files. App icons (`img/icon-180/192/512.png`) are rendered from `img/icon.svg`.

Photos are cropped with `object-fit: cover` at fixed aspect ratios (4:3 ribbon, 16:9 cover, 21:8 day card, 16:8 place card) on a `#221a18` placeholder, always under a gradient toward lacquer.

## Do's and Don'ts

### Do:
- **Do** use vermilion for every route line, primary action and scene time, and nothing else for those jobs.
- **Do** keep sodium for now/today/you: the present scene, today's day, the current marker, focus, the driver action.
- **Do** set every number in tabular numerals.
- **Do** put text over photos only at the gradient's dark end, in white or rice-ink.
- **Do** make every control a pill with a 40–48px hit area (44px for inputs and check rows).
- **Do** structure with 1px hairlines and tonal steps before reaching for a card.
- **Do** move things on `cubic-bezier(.16,1,.3,1)`, and respect `prefers-reduced-motion` (all animation off).
- **Do** credit every new photo in `data/credits.js`.

### Don't:
- **Don't** add a second accent hue or a light theme; the driver card and print are the only light surfaces.
- **Don't** use yellow for ordinary labels, prices or dates that are not about the present.
- **Don't** put a small label or date line above a title as an eyebrow; the date lives in the day nav.
- **Don't** use hard or offset shadows; shadows are soft, downward and only on floating things.
- **Don't** use uppercase or letter-spaced labels.
- **Don't** render the city glyph as an image or in a Latin face.
- **Don't** hide content behind scroll reveals; motion follows the map and the page, it never gates reading.
