import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoDivider, NeoIcon, NeoToggleButton, NeoToolbar } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoToolbar>;

const meta: Meta<Args> = {
  title: 'Layout/Toolbar',
  ...describeReact('neo-toolbar'),
  args: { label: 'Floor plan', vertical: false },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoToolbar {...args}><NeoToggleButton iconOnly aria-label="Select" pressed><NeoIcon name="move" /></NeoToggleButton><NeoToggleButton iconOnly aria-label="Draw walls"><NeoIcon name="grid" /></NeoToggleButton><NeoDivider vertical /><NeoButton iconOnly aria-label="Undo"><NeoIcon name="back" /></NeoButton></NeoToolbar></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Upright: StoryObj<Args> = { args: { vertical: true } };
