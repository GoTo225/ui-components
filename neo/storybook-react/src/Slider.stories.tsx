import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSlider } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSlider>;

const meta: Meta<Args> = {
  title: 'Slider',
  ...describeReact('neo-slider'),
  args: { label: 'Brightness', value: 70, unit: '%', min: 0, max: 100, step: 1, name: 'level', disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 360 }}><NeoSlider {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Steps: StoryObj<Args> = { args: { label: 'Temperature', value: 21.5, min: 16, max: 26, step: 0.5, unit: '°' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
