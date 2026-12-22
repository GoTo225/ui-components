import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoSteps } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { setupSteps } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoSteps, 'neoNavigate'>> & Record<string, unknown>;

const meta: Meta<Args> = {
  title: 'Navigation/Steps',
  component: NeoSteps,
  ...describeAngular('neo-steps'),
  args: { label: 'Adding a device', items: setupSteps, value: 'name', linear: true, readonly: false, change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 760px"><neo-steps ${bind(args)}></neo-steps></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Any step can be chosen. */
export const Free: StoryObj<Args> = { args: { linear: false } };

/** Too narrow for every label: only the current step keeps its words. */
export const Phone: StoryObj<Args> = { render: (args) => ({ props: args, template: `<div style="max-width: 340px"><neo-steps ${bind(args)}></neo-steps></div>` }) };
