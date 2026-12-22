# SHIV//VERSE

Shiv Chavda’s interactive engineering portfolio. React and Vite render an illustrated rooftop, project case studies, a playground and a contact form. The illustrations, fonts and synthesized music are local to the site.

## Development

Use Node 22.12+ or Node 24 and npm.

```sh
npm ci
npm run dev
```

## Verification

```sh
npm run lint
npm run build
npx playwright install chromium
npm test
```

Playwright builds and serves the production bundle at port 4173. Set `CHROMIUM_PATH` to use an existing Chromium binary. The browser tests cover the scene, dock at seven viewport sizes, keyboard and audio controls, project demos, contact states and automated accessibility checks. GitHub and Formspree requests are intercepted in tests. For a manual graphics check, open Playground, choose Skyline and use Boost and Pause. Select Low under Settings to see the drawn fallback.

## Editing

- Profile, résumé, links, experience, projects and skills live in `src/data/content.js`. Update the slug mapping in `src/components/ProjectArt.jsx` to add a project cover.
- The rooftop blends three local illustrations from `public/verse`. Each has a smaller WebP variant. The 24-hour slider also controls the light in the 3D scene. The live clock stays on India Standard Time. The small clock beside the slider syncs the scene to IST.
- Interface, graphics and volume preferences are stored under `verse-2` in local storage. Playback requires user interaction. The player title opens the track list and eight drum pads. Music and pad volume share one control. Interaction sounds have a separate switch and volume.
- The city loads Three.js on demand, uses instanced buildings and shaders, pauses offscreen and reduces resolution under load. Reduced motion, data saving or Low graphics keep the illustrated skyline. The independently interactive CityBrain graph uses sample roads and the DoodleIt canvas is local.
- Press `/` or Ctrl/Cmd+K to open the command palette. Type `help` for commands and `play` for the rooftop challenge. The two secret keyboard sequences are in `src/components/EasterEggs.jsx`.
- GitHub activity uses public repositories and a session cache. Form submissions use the existing Formspree endpoint. No API keys are required.

## Preview

Changes on `portfolio-v2` receive branch previews from the connected Vercel project. Keep this branch separate from production until the design is approved.
