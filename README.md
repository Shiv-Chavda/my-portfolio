# SHIV//VERSE

Shiv Chavda’s engineering portfolio, built with React and Vite. The introduction combines hand-lettered type, a small SVG spider and a pointer-reactive dot field. The work index opens six short, code-linked case studies.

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

- Click the role to advance it or use pause to hold it. Tap Pip, press Enter on the spider or drag anywhere across the viewport. As you scroll, Pip moves to the web. Choose a web knot on desktop to jump between sections.
- Drag across the miniature city to set any time of day. The skyline and palette follow the selected time. The small clock next to the skyline syncs it to India Standard Time. The header clock is always live. The moon and sun buttons jump to 22:00 and noon.
- The dock lens reacts to mouse, touch and keyboard focus without changing the size of its hit targets. Reduced motion disables the physics, click words and theme cuts. Preferences are kept in local storage under `verse-2`.
- The speaker button turns on the four short local samples in `public/sfx` and maps the six projects to six different pads on the steel tongue drum. The instrument can be played separately by clicking **Steel drum** or opening Groove and choosing **Play the drum**. Use keys 1–8 or tap a pad. There is no background music.
- Switch project views, flip the portrait, expand job entries, or choose a strand in the tech stack to open its associated project. GitHub repositories load on demand and can be filtered by language. The contact form uses Formspree.
- Press `/` or Ctrl/Cmd+K to open the terminal. Type `help` for commands. Tab completes a command and the up arrow recalls previous entries.

## Maintenance

Update portfolio content and links in `src/data/content.js`. Match each project slug with an SVG in `src/components/ProjectArt.jsx`. Base layout lives in `src/cover.css`, interactions in `src/interactions.css` and content sections in `src/portfolio.css`. Edit the examples in `src/sections/Skills.jsx` when changing a project slug. Fonts, portrait variants, favicon and social preview are served locally.

Changes on `portfolio-v2` receive a branch preview from Vercel. Production stays on `main`.
