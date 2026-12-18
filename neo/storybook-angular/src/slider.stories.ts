import type { Meta, StoryObj } from '@storybook/angular';
import { NeoSlider } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoSlider> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Slider',
  component: NeoSlider,
  ...describeAngular('neo-slider'),
  args: { label: 'Brightness', value: 70, unit: '%', min: 0, max: 100, step: 1, name: 'level', disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 360px"><neo-slider ${bind(args)}></neo-slider></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Steps: StoryObj<Args> = { args: { label: 'Temperature', value: 21.5, min: 16, max: 26, step: 0.5, unit: '°' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
