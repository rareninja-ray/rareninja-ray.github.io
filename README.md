# Raremaster_ray — Personal Website

My little corner of the internet: a pixel-art autobiography with Attack on Titan / Ghibli vibes, a birthday countdown and a tiny playable arena game.

**Live site:** https://rareninja-ray.github.io/

## What's inside

- **About Me / My Life / Favourite Stuff / Working On** — who I am, what I love, and what I'm building.
- **Birthday countdown** — counting down to 17 February.
- **Titan Slayer — ODM Arena** — a no-guns, top-down arena game: blade combos (3-hit finisher), Shift gas dash, C momentum slide, E / right-click ODM grapple with lock-on strike, 3 hearts, endless waves and auto-respawn. Blood-red theme.
- **Letters** — visitor letters are saved in the browser's `localStorage` (no backend, nothing leaves the visitor's device).
- **Music + SFX** — background track (`aot.mp3`) and blade "slice" sound effects, each with its own on/off toggle.
- **Day / Night sky** — the animated background follows the visitor's local clock: after 7 PM it switches to a moonlit night theme (moon, stars, shooting stars, fireflies, glowing titan eyes). Force it with `?night=1` or `?day=1`.

## Tech

Pure static **HTML + CSS + JavaScript** — no build step, no frameworks, no backend. Works straight from `index.html`.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

---

Made with pixel love by Raremaster_ray. Chase your dreams :) SINSO_SASOGAYO
