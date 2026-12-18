import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoWatering } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { zones } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoWatering>;

const meta: Meta<Args> = {
  title: 'Smart home/Watering',
  ...describeReact('neo-watering'),
  args: { label: 'Garden', zones, running: ['roses'], note: 'Next run tomorrow at 06:00, unless it rains.', disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoWatering {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Disabled: StoryObj<Args> = { args: { running: [], disabled: true } };
