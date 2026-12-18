import type { Meta, StoryObj } from '@storybook/angular';
import { NeoUptime } from '@stuff-by-toby/neo-angular';
import { uptime } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoUptime>;

const meta: Meta<Args> = {
  title: 'Dashboard/Uptime',
  component: NeoUptime,
  ...describeAngular('neo-uptime'),
  args: { label: 'Kitchen sensor', days: uptime, summary: '' },
  render: (args) => ({ props: args, template: `<div style="max-width: 360px"><neo-uptime ${bind(args)}></neo-uptime></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
