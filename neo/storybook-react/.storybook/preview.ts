import type { Preview, ReactRenderer } from '@storybook/react-vite';
import { withThemeByDataAttribute } from '@storybook/addon-themes';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import '@stuff-by-toby/neo-tokens/tokens.css';
import '../../storybook-shared/page.css';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: { controls: { expanded: true }, a11y: { test: 'error' } },
  decorators: [
    withThemeByDataAttribute<ReactRenderer>({ themes: { Light: 'light', Dark: 'dark' }, defaultTheme: 'Light', attributeName: 'data-theme' }),
  ],
};
export default preview;
