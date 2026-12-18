import type { Meta, StoryObj } from '@storybook/angular';
import { NeoMeter } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoMeter>;

const meta: Meta<Args> = {
  title: 'Dashboard/Meter',
  component: NeoMeter,
  ...describeAngular('neo-meter'),
  args: { label: 'Kitchen', value: 12.5, min: 0, max: 15.2, unit: 'kWh', big: false },
  render: (args) => ({ props: args, template: `<div style="max-width: 360px"><neo-meter ${bind(args)}></neo-meter></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithAMark: StoryObj<Args> = { args: { label: 'December budget', value: 30.8, max: 65, unit: '€', digits: 2, big: true, mark: 31.45, markLabel: 'plan for today' } };

export const OverTheLimit: StoryObj<Args> = { args: { label: 'Data', value: 58, max: 50, unit: 'GB' } };
