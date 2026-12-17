import type { AngularRenderer, Preview } from '@storybook/angular';
import { withThemeByDataAttribute } from '@storybook/addon-themes';

// The stylesheets are listed in angular.json.
const preview: Preview = {
  tags: ['autodocs'],
  parameters: { controls: { expanded: true }, a11y: { test: 'error' } },
  decorators: [
    withThemeByDataAttribute<AngularRenderer>({ themes: { Light: 'light', Dark: 'dark' }, defaultTheme: 'Light', attributeName: 'data-theme' }),
  ],
};
export default preview;
