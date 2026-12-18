import type { Meta, StoryObj } from '@storybook/angular';
import { NeoButton } from '@stuff-by-toby/neo-angular';
import { icons } from '../../storybook-shared/describe';
import { bind, describeAngular, icon } from './describe';

type Args = Pick<NeoButton, 'variant' | 'type' | 'iconOnly' | 'disabled'> & { text: string };

const meta: Meta<Args> = {
  title: 'Button',
  component: NeoButton,
  ...describeAngular('neo-button'),
  args: { text: 'Save', variant: 'default', type: 'button', iconOnly: false, disabled: false },
  render: (args) => ({ props: args, template: `<neo-button ${bind(args)}>{{ text }}</neo-button>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Variants: StoryObj<Args> = {
  render: () => ({
    template: `<div class="row">
  <neo-button>Default</neo-button>
  <neo-button variant="primary">Primary</neo-button>
  <neo-button variant="quiet">Quiet</neo-button>
  <neo-button disabled>Disabled</neo-button>
</div>`,
  }),
};

export const IconOnly: StoryObj<Args> = {
  render: () => ({ template: `<neo-button iconOnly aria-label="More">${icon(icons.more)}</neo-button>` }),
};
