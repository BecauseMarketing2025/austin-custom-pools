# Austin Custom Pools website

`site/` is the website. GitHub Pages serves it, and the Wix site shows it, so a push to `main` updates the live design within a few minutes.

| Path | What it is |
| --- | --- |
| `build.py` | All page content: copy, photos, reviews, menu, form. Edit this, then run `python3 build.py` |
| `site/assets/acp.css`, `acp.js` | Design and behaviour |
| Accessibility menu | Bottom left on every page: `access()` at the end of `acp.js`, styles at the end of `acp.css`. Write font sizes as `calc(16px*var(--ts,1))` so the text size setting reaches them |
| `site/assets/water.js` | Water shaders (WebGL): the aerial opening on Home, the phone menu that fills with water, the water between pages, and the ripple between photos on Project stories |
| `site/assets/build3d.js` | The 3D pool that builds as you scroll (three.js, all modelled in code) |
| `site/embed/acp-site.js` | The `<acp-site>` custom element that runs these pages inside Wix |
| `wix/` | Wix page code and backend code for the quote form |
| `test/` | Browser checks used during development (Playwright) |

`site/*.html` is generated. Do not edit it by hand.

## Connecting a Wix page
1. Add > Embed code > Custom element. Server URL `https://becausemarketing2025.github.io/austin-custom-pools/embed/acp-site.js`, tag name `acp-site`, width 100%, height auto, min height 100vh. The tag name only saves if you leave the box with Tab after typing it. New pages: duplicate an existing page and change its address, so the element keeps the ID `customElement1`.
2. Put `wix/masterPage.js` in the site-wide code and `wix/backend/leads.web.js` as the backend file. Create the `Leads` collection described in that file.
3. Keep the page address the same as today (`/remodel`, `/process` and so on). The element loads the matching page.

Photos and the film stay in the client's Wix media library. The quote form never says "sent" until Wix confirms it saved.
