import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoIcon, NeoToolbar, NeoTooltip } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTooltip>;

const meta: Meta<Args> = {
  title: 'Overlays/Tooltip',
  ...describeReact('neo-tooltip'),
  args: { text: 'Turn the heating down by one degree' },
  render: (args) => (
    <div className="room">
      <NeoTooltip {...args}>
        <NeoButton iconOnly aria-label="Cooler"><NeoIcon name="snow" /></NeoButton>
      </NeoTooltip>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const InAToolbar: StoryObj<Args> = {
  render: () => (
    <div className="room">
      <NeoToolbar label="Room tools">
        <NeoTooltip text="Lights off in this room"><NeoButton iconOnly aria-label="Lights off"><NeoIcon name="bulb" /></NeoButton></NeoTooltip>
        <NeoTooltip text="Lock the doors"><NeoButton iconOnly aria-label="Lock"><NeoIcon name="lock" /></NeoButton></NeoTooltip>
        <NeoTooltip text="Turn the heating down by one degree"><NeoButton iconOnly aria-label="Cooler"><NeoIcon name="snow" /></NeoButton></NeoTooltip>
      </NeoToolbar>
    </div>
  ),
};
