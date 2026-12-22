import { defineConfig } from 'vite';

export default defineConfig({
  // Relative, so the pages also work in a folder, as on GitHub Pages.
  base: './',
  build: { rollupOptions: { input: ['index.html', 'basics.html', 'dashboard.html', 'home.html', 'form.html', 'pickers.html', 'choices.html', 'layout.html', 'overlays.html', 'navigation.html', 'data.html'] } },
});
