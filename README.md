# Shiv Chavda's portfolio

A comic-verse themed portfolio built with React, Vite, Framer Motion and three.js.

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # production build in dist/
npm run lint
```

## Edit the content

All text (profile, projects, experience, skills) is in `src/data/content.js`.

- Set `profile.availability` to something like `'Open to work'` to show a badge in the hero.
- Each project's cover art is drawn in `src/components/ProjectArt.jsx`, keyed by the project's `slug`.

## How it stays smooth

- The 3D city (`src/three/city.js`) is downloaded only when effects are on, and animates on the graphics chip.
- It lowers its resolution on slow devices, and falls back to a drawn skyline if that is not enough.
- It pauses when off screen or when the tab is hidden.
- Visitors who ask for reduced motion or data saving, and very low-end devices, start with effects off. The button in the header switches them.

## Secret codes

There are two. Type them on a keyboard.
