import type { Meta, StoryObj } from '@storybook/angular';
import { NeoWatering } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { zones } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoWatering> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Watering',
  component: NeoWatering,
  ...describeAngular('neo-watering'),
  args: { label: 'Garden', zones, running: ['roses'], note: 'Next run tomorrow at 06:00, unless it rains.', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-watering ${bind(args)}></neo-watering></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Disabled: StoryObj<Args> = { args: { running: [], disabled: true } };
