# Notes for Claude
- Owner: Brandon (Because Marketing), for Austin Custom Pools. Edit `build.py` and `site/assets/`, run `python3 build.py`, commit `site/`.
- Keep the ten page addresses; they match the existing Wix pages and their search rankings.
- The $100 Amazon gift card is left out on purpose: its posted terms ended March 31, 2020.
- The before and after pair in the old Studio draft looks AI-edited; before and afters here use only the photos from the live site.
- Colour: deep #061a2e, ink #0c2740, limestone #e6ecee, ember #f4b25f (actions only). Type: Marcellus and Instrument Sans.
- Town pages: one entry per town in `areas.py`, slug ending `-tx`. `build.py` makes `site/<slug>.html`, the "Areas we serve" page (`pools.html`) and `site/areas.json`; the Wix router `pools` (`wix/backend/routers.js`) serves them at `/pools/<slug>`, so a new town needs no Wix change. Permit rules carry their source in `src`; recheck them before editing. Don't claim finished jobs in a town unless Austin confirms.
- Menu pictures load on first hover (`data-ms`), and the film poster loads when near. Keep Home light: its first view should ask for only two or three pictures.
- Pool resurfacing page: `resurface.py`, served at `/pools/pool-resurfacing-houston-tx` by the same router. It isn't a town, so keep it out of `AREAS`. Its costs and lifespans are published national figures, never Austin's prices.
- Its "How it goes" drawing is `resurface_art.py`: `acp.js` sets `data-s` and `d2`..`d6` as steps scroll by, and `.rsf` in `acp.css` animates it. Questions that open one at a time come from `resurface.faq()` (`.fq`), used here, on the town pages and on Remodel.
