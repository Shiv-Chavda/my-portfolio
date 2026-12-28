# Shiv

Shiv Chavda’s engineering portfolio, built with React and Vite. The introduction combines playable lettering, a vector skyline and a draggable spider. The work index opens six short, code-linked case studies.

## Run locally

Use Node 22.12+ or Node 24 and npm.

```sh
npm ci
npm run dev
```

## Check a change

```sh
npm run lint
npm run build
npx playwright install chromium
npm test
```

Playwright builds and serves the production bundle on port 4173. To use an existing Chromium binary, set `CHROMIUM_PATH`. Tests intercept GitHub and Formspree requests. They exercise the role rotation, spider, scroll tracker, project dialogs, keyboard controls, palette changes, audio controls and contact states. They also check seven viewport sizes and run automated accessibility scans in both palettes.

## Interaction guide

- The opening title card runs once per tab. A tap, a key or a scroll skips it. Section links and reduced-motion visits bypass it.
- Hover or tap the letters of Shiv’s name to play warm felt piano notes from G4 to A5. To play them one at a time, focus the name and press Enter or Space. Click the role to advance it or use pause to hold it.
- Tap Pip, press Enter on the spider or drag it across the viewport. As you scroll, Pip moves to the web. Click a web knot on desktop to jump between sections. Pip wears headphones while the backing track plays. With full motion enabled, Pip naps after 18 idle seconds and waves when activity resumes.
- Use the moon or sun to change palettes. The header clock always shows live India Standard Time. The palette, mute preference and drum volume are saved under `verse-3`.
- On a desktop, the ink cursor switches to a web pointer over links and buttons. A short web strand catches the edge and retracts. Touchscreens, reduced motion, forced colors and low-power mode skip this effect.
- The dock follows mouse, touch and keyboard focus. Slide across its icons on a phone and release to navigate. Both toolbars use [unzoid/liquid-glass](https://github.com/unzoid/liquid-glass) through `@moerat/liquid-glass`. CSS provides the lens on devices without a suitable GPU and in reduced-motion mode. The package license ships in `public/liquid-glass-LICENSE.txt`.
- Sound starts enabled. Browsers may require a tap, click or key before playback. The speaker toggles sound. Use the music button at the end of the dock to pause or resume the backing track independently. Each project has a different steel drum note. Open Groove and choose **Play the drum** to play the instrument directly with keys 1–8 or by tapping a pad.
- Switch project views, flip the portrait, expand job entries or choose a strand in the tech stack to open its associated project. GitHub repositories load on demand and can be filtered by language. The contact form uses Formspree.

## GitHub activity

The calendar opens on the busiest day. Hover, tap or drag across a row to explore the dates. Use the previous and next controls or focus the chart and press the arrow keys. The graph wraps into two rows on smaller screens.

The site loads GitHub data as the section approaches the viewport. Vite and Vercel serve the same endpoint at `/api/contributions`. It reads the public calendar for `profile.githubUser`, checks the daily counts against GitHub’s total and caches the result for an hour on Vercel. No token is required. The latest public branch push and repository filters use separate GitHub REST requests.

If the calendar is unavailable, visitors see a dated copy of the real graph in `src/data/contributions.json`. To refresh that file, run the following from a second terminal with the local development server running.

```sh
curl -fsS http://localhost:5173/api/contributions -o /tmp/contributions.json && mv /tmp/contributions.json src/data/contributions.json
```

## Media

The whole portfolio shares one fixed background drawn with CSS, SVG and canvas. The skyline fades as the visitor scrolls down and stays faint in reduced-motion mode.

Interaction samples live in `public/sfx`. The name uses a transposed felt piano sample. The project pads use the steel tongue drum in `src/fx/audio.js`. The original instrumental **After Hours** is a 40-second loop in `public/audio`. The piano and music were created with Sound. Matching bars were crossfaded for the loop. Playback waits for a gesture if the browser blocks autoplay, pauses in hidden tabs and respects saved preferences.

## Maintenance

Update portfolio content and links in `src/data/content.js`, the introduction in `src/components/Hero.jsx` and the bio in `src/sections/About.jsx`. Match each project slug with an SVG in `src/components/ProjectArt.jsx`. Base layout lives in `src/cover.css`, the skyline and page transitions in `src/print.css`, interactions in `src/interactions.css` and content sections in `src/portfolio.css`. Edit the examples in `src/sections/Skills.jsx` when changing a project slug. Fonts, portrait variants, favicon and social preview are served locally.

Changes on `portfolio-v2` receive a branch preview from Vercel. Production stays on `main`.
