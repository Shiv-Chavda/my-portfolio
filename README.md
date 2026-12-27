# SHIV//VERSE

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

Playwright builds and serves the production bundle on port 4173. To use an existing Chromium binary, set `CHROMIUM_PATH`. Tests intercept GitHub, Sony Pictures and Formspree requests. They exercise the role rotation, spider, scroll tracker, project dialogs, keyboard controls, palette changes, audio controls and contact states. They also check seven viewport sizes and run automated accessibility scans in both palettes.

## Interaction guide

- The opening title card runs once per tab. A tap, a key or a scroll skips it. Section links and reduced-motion visits bypass it.
- Hover or tap the letters of Shiv’s name. To play them one at a time, focus the name and press Enter or Space. Click the role to advance it or use pause to hold it.
- Tap Pip, press Enter on the spider or drag it across the viewport. As you scroll, Pip moves to the web. Click a web knot on desktop to jump between sections.
- Use the moon or sun to change palettes. The header clock always shows live India Standard Time. The palette, mute preference and drum volume are saved under `verse-3`.
- The dock follows mouse, touch and keyboard focus. Slide across its icons on a phone and release to navigate. Both toolbars use [unzoid/liquid-glass](https://github.com/unzoid/liquid-glass) through `@moerat/liquid-glass`. CSS provides the lens on devices without a suitable GPU and in reduced-motion mode. The package license ships in `public/liquid-glass-LICENSE.txt`.
- Sound starts enabled. Browsers may require a tap, click or key before playback. The speaker toggles interaction sounds and any configured soundtrack. Each project has a different steel drum note. Open Groove and choose **Play the drum** to play the instrument directly with keys 1–8 or by tapping a pad.
- Switch project views, flip the portrait, expand job entries or choose a strand in the tech stack to open its associated project. GitHub repositories load on demand and can be filtered by language. The contact form uses Formspree.

## Media

The landing scene is drawn with CSS, SVG and canvas. The static film reference in About links to the [Sony Pictures film page](https://www.sonypictures.com/movies/spidermanintothespiderverse). If the remote poster cannot load, its credit and link remain available.

Interaction samples live in `public/sfx`. The project does not bundle a film soundtrack. To enable a single supplied recording cleared for website playback, set `VITE_SOUNDTRACK_URL` to its public path before building. The player attempts autoplay, retries after input if blocked, pauses when the tab is hidden and respects the saved mute preference. Leave the variable unset to use only effects and the playable notes. Vite exposes this setting to visitors, so keep credentials out of the URL.

## Maintenance

Update portfolio content and links in `src/data/content.js`. Match each project slug with an SVG in `src/components/ProjectArt.jsx`. Base layout lives in `src/cover.css`, the skyline and page transitions in `src/print.css`, interactions in `src/interactions.css` and content sections in `src/portfolio.css`. Edit the examples in `src/sections/Skills.jsx` when changing a project slug. Fonts, portrait variants, favicon and social preview are served locally.

Changes on `portfolio-v2` receive a branch preview from Vercel. Production stays on `main`.
