import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoFloorPlan } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { rooms } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoFloorPlan>;

const meta: Meta<Args> = {
  title: 'Smart home/Floor plan',
  ...describeReact('neo-floor-plan'),
  args: { label: 'Floor plan', rooms, lit: ['living', 'hall'], disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 760 }}><NeoFloorPlan {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
