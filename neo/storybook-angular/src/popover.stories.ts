import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoPopover } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoPopover, 'neoOpen' | 'neoClose'>> & Record<'neoOpen' | 'neoClose', () => void>;

const meta: Meta<Args> = {
  title: 'Overlays/Popover',
  component: NeoPopover,
  ...describeAngular('neo-popover'),
  args: { heading: 'Eco mode', align: 'start', open: false, neoOpen: fn(), neoClose: fn() },
  render: (args) => ({
    props: args,
    template: `<div class="room"><neo-popover ${bind(args)}>
  <neo-button slot="trigger">What is Eco?</neo-button>
  <p style="margin: 0; color: var(--neo-muted)">The heating drops to 17° thirty minutes after the last person leaves, and warms up again before anyone is due home.</p>
  <neo-switch checked>Use Eco on weekdays</neo-switch>
</neo-popover></div>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
