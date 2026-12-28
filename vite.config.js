import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import contributions from './api/contributions.js';

function serveCalendar(server) {
  server.middlewares.use('/api/contributions', contributions);
}

export default defineConfig({
  plugins: [
    react(),
    { name: 'github-calendar', configureServer: serveCalendar, configurePreviewServer: serveCalendar },
  ],
});
