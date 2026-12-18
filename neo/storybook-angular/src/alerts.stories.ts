import type { Meta, StoryObj } from '@storybook/angular';
import { NeoAlerts } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { alerts } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoAlerts, 'neoAction'>> & { neoAction: () => void };

const meta: Meta<Args> = {
  title: 'Dashboard/Alerts',
  component: NeoAlerts,
  ...describeAngular('neo-alerts'),
  args: { label: 'Needs attention', alerts, neoAction: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-alerts ${bind(args)}></neo-alerts></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const AllSettled: StoryObj<Args> = { args: { alerts: [] } };
