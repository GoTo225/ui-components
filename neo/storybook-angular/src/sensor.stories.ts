import type { Meta, StoryObj } from '@storybook/angular';
import { NeoSensor } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoSensor>;

const meta: Meta<Args> = {
  title: 'Smart home/Sensor',
  component: NeoSensor,
  ...describeAngular('neo-sensor'),
  args: { label: 'Motion, hall', value: 'Quiet', icon: 'motion', alert: false },
  render: (args) => ({ props: args, template: `<div style="max-width: 200px"><neo-sensor ${bind(args)}></neo-sensor></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Alert: StoryObj<Args> = { args: { label: 'Bathroom window', value: 'Open', icon: 'window', alert: true } };
