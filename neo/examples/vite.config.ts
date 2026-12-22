import { defineConfig } from 'vite';

export default defineConfig({
  build: { rollupOptions: { input: ['index.html', 'dashboard.html', 'home.html', 'form.html', 'pickers.html', 'choices.html', 'layout.html', 'overlays.html', 'navigation.html', 'data.html'] } },
});
