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

- Click a role to step through the titles manually. The adjacent play and pause control switches automatic rotation. Drag Pip, release, or focus the spider and press Enter. The scroll thread doubles as a section index on larger screens.
- The 24-hour slider moves the background light. With **Follow scene**, the palette also changes at 06:30 and 18:00. The clock beside the slider syncs the scene to India Standard Time. The header always shows the live time in India.
- Settings persist under `verse-2` in local storage. Reduced motion and Low graphics stop automatic role changes, physics, canvas animation and transitions. The title and spider stay interactive.
- Sound starts after user interaction. The player title opens the track list and eight drum pads. Music and pad volume share one control. Interaction sounds have a separate switch and volume.
- Press `/` or Ctrl/Cmd+K to open the terminal. Type `help` for commands. Tab completes a command and the up arrow recalls previous entries.
- Switch between grid and list views, flip the portrait, expand job entries or filter GitHub repositories by language. Public repository data is fetched near the GitHub section and cached for the session. The contact form uses Formspree.

## Maintenance

Update portfolio content and links in `src/data/content.js`. Match each project slug with an SVG in `src/components/ProjectArt.jsx`. The introduction and navigation styles live in `src/cover.css`, with the content sections in `src/portfolio.css`. Fonts, portrait variants, favicon and social preview are served locally.

Changes on `portfolio-v2` receive a branch preview from Vercel. Production stays on `main`.
