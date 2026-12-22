import { defineConfig, devices } from '@playwright/test';

// One test suite, run against the same page in every framework and every browser engine.
// For React and Angular that page is a story, so Storybook has to be built first: pnpm build. Run it with pnpm neo:test from the root.
const story = '/iframe.html?id=overview--all-together&viewMode=story';
const apps = {
  web: { port: 4731, dir: 'examples/dist', page: '/basics.html' },
  react: { port: 4732, dir: 'storybook-react/dist', page: story },
  angular: { port: 4733, dir: 'storybook-angular/dist', page: story },
};
const browsers = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
};

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  reporter: [['list']],
  projects: Object.entries(apps).flatMap(([app, { port, page }]) =>
    Object.entries(browsers).map(([browser, device]) => ({
      name: `${app}-${browser}`,
      metadata: { page },
      use: { ...device, baseURL: `http://localhost:${port}` },
      // The components themselves are tested without a framework, in every browser.
      // Every single story is checked once per framework, in one browser.
      testIgnore: app === 'web' ? 'stories.spec.ts' : browser === 'chromium' ? ['components.spec.ts', 'devices.spec.ts', 'layout.spec.ts', 'overlays.spec.ts', 'navigation.spec.ts', 'data.spec.ts', 'forms.spec.ts', 'pickers.spec.ts', 'choices.spec.ts'] : ['components.spec.ts', 'devices.spec.ts', 'layout.spec.ts', 'overlays.spec.ts', 'navigation.spec.ts', 'data.spec.ts', 'forms.spec.ts', 'pickers.spec.ts', 'choices.spec.ts', 'stories.spec.ts'],
    })),
  ),
  // The servers start in this folder, so the paths above are relative to it.
  webServer: Object.values(apps).map(({ port, dir }) => ({
    command: `pnpm exec vite preview ${dir} --outDir . --port ${port} --strictPort`,
    port,
    // Never test whatever else happens to run on this port.
    reuseExistingServer: false,
  })),
});
