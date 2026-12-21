import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoBrewer } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { drinks } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoBrewer>;

const meta: Meta<Args> = {
  title: 'Smart home/Coffee maker',
  ...describeReact('neo-brewer'),
  args: { label: 'Coffee maker', drinks, drink: 'coffee', strength: 3, strengths: 5, note: '120 ml', brewing: false, disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoBrewer {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Brewing: StoryObj<Args> = { args: { brewing: true } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
