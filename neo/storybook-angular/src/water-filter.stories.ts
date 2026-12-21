import type { Meta, StoryObj } from '@storybook/angular';
import { NeoWaterFilter } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoWaterFilter, 'neoAction'>> & Record<'input' | 'change' | 'neoAction', () => void>;

const meta: Meta<Args> = {
  title: 'Smart home/Water filter',
  component: NeoWaterFilter,
  ...describeAngular('neo-water-filter'),
  args: { label: 'Water filter', heading: 'Drinking water filter', life: 62, note: 'Lasts about 4 more months', quality: 'Water quality: good, 38 ppm', salt: 18, saltNote: 'add 10 kg this week', regenerate: true, action: 'Order a filter', disabled: false, flat: false, input: fn(), change: fn(), neoAction: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-water-filter ${bind(args)}></neo-water-filter></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const FilterOnly: StoryObj<Args> = { args: { salt: undefined, regenerate: undefined } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
