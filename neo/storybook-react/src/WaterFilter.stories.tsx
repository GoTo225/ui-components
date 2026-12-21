import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoWaterFilter } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoWaterFilter>;

const meta: Meta<Args> = {
  title: 'Smart home/Water filter',
  ...describeReact('neo-water-filter'),
  args: { label: 'Water filter', heading: 'Drinking water filter', life: 62, note: 'Lasts about 4 more months', quality: 'Water quality: good, 38 ppm', salt: 18, saltNote: 'add 10 kg this week', regenerate: true, action: 'Order a filter', disabled: false, flat: false, onInput: fn(), onChange: fn(), onAction: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoWaterFilter {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const FilterOnly: StoryObj<Args> = { args: { salt: undefined, regenerate: undefined } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
