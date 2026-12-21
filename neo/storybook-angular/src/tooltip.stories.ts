import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoTooltip } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoTooltip>;

const meta: Meta<Args> = {
  title: 'Overlays/Tooltip',
  component: NeoTooltip,
  ...describeAngular('neo-tooltip'),
  args: { text: 'Turn the heating down by one degree' },
  render: (args) => ({
    props: args,
    template: `<div class="room"><neo-tooltip ${bind(args)}>
  <neo-button icon-only aria-label="Cooler"><neo-icon name="snow"></neo-icon></neo-button>
</neo-tooltip></div>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const InAToolbar: StoryObj<Args> = {
  render: () => ({
    template: `<div class="room"><neo-toolbar label="Room tools">
  <neo-tooltip text="Lights off in this room"><neo-button icon-only aria-label="Lights off"><neo-icon name="bulb"></neo-icon></neo-button></neo-tooltip>
  <neo-tooltip text="Lock the doors"><neo-button icon-only aria-label="Lock"><neo-icon name="lock"></neo-icon></neo-button></neo-tooltip>
  <neo-tooltip text="Turn the heating down by one degree"><neo-button icon-only aria-label="Cooler"><neo-icon name="snow"></neo-icon></neo-button></neo-tooltip>
</neo-toolbar></div>`,
  }),
};
