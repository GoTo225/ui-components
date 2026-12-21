import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoPopover, NeoSwitch } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoPopover>;

const meta: Meta<Args> = {
  title: 'Overlays/Popover',
  ...describeReact('neo-popover'),
  args: { heading: 'Eco mode', align: 'start', open: false, onOpen: fn(), onClose: fn() },
  render: (args) => (
    <div className="room">
      <NeoPopover {...args}>
        <NeoButton slot="trigger">What is Eco?</NeoButton>
        <p style={{ margin: 0, color: 'var(--neo-muted)' }}>The heating drops to 17° thirty minutes after the last person leaves, and warms up again before anyone is due home.</p>
        <NeoSwitch checked>Use Eco on weekdays</NeoSwitch>
      </NeoPopover>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};
