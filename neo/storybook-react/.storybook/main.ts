import type { StorybookConfig } from '@storybook/react-vite';

const angular = 'http://localhost:6007';

// Storybook looks once, at its own start, whether the other one is there. If it is not,
// the browser later refuses to load its stories. So wait for it, at most two minutes.
async function answers(url: string): Promise<void> {
  const end = Date.now() + 120_000;
  while (Date.now() < end) {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) }).catch(() => undefined);
    if (response?.ok) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-themes'],
  core: { disableTelemetry: true },
  // Properties and events come from the web components, see ../storybook-shared/describe.ts.
  typescript: { reactDocgen: false },
  refs: async () => {
    // "pnpm neo:storybook" runs both through dev:both, and then this one lists the Angular stories too.
    if (process.env['npm_lifecycle_event'] !== 'dev:both') return {};
    await answers(`${angular}/iframe.html`);
    return { angular: { title: 'Angular', url: angular } };
  },
};
export default config;
