# The Making of London

*Wing IV · City Biographies · The War Room Atlas · 1600–2024*

**[▶ Open the live visualization](https://ashbybrewer.github.io/making-of-london/)**

Port becomes counting-house: four centuries of inversion, with a Booth-palette poverty map and a demographic lens.

## What you're looking at

London told as a single inversion: the world's greatest port dies and the world's greatest financial centre grows in its place. Population, dock tonnage, and City employment trace the swap; a Charles Booth–palette poverty map and a demographic lens read the city street by street across four centuries.

## How to explore

Scrub the timeline from Shakespeare's city to the present. Toggle the lenses to switch between growth, poverty, and demographic readings.

## Sourced vs. modeled

Every figure on the board is labeled for what it is. Archival and census-derived numbers carry **SOURCED**; constructed indices, interpolations, and forecasts carry **MODELED**. The line is never blurred.

## Build

The entire piece is one self-contained `index.html` — React 18 and all data inlined, only fonts load from a CDN. No servers, no API keys, no install. Open it anywhere, it runs forever.

The original JSX source lives in `src/`. To rebuild from source, use the esbuild pipeline in [war-room-atlas](https://github.com/ashbybrewer/war-room-atlas):

```
node build/build.mjs src/<file>.jsx
```

## Authorship

Designed and directed by **William Brewer** (Nashville, Tennessee). Built in collaboration with AI (Anthropic's Claude). The research direction, historical judgment, error-catching, and product decisions are the human contribution — the framing says so honestly, because that honesty is the point.

Part of [**The War Room Atlas**](https://github.com/ashbybrewer/war-room-atlas) — interactive instruments for reading power.

Licensed MIT — free to use, adapt, and teach with.
