import type { Meta, StoryObj } from '@storybook/angular';
import { NeoRule } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { triggers, conditions, actions } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoRule> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Rule',
  component: NeoRule,
  ...describeAngular('neo-rule'),
  args: { label: 'Evening', trigger: 'sunset', triggers, condition: 'home', conditions, action: 'evening', actions, active: true, note: 'When the sun sets and someone is home: blinds down, lights 40 %.', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 960px"><neo-rule ${bind(args)}></neo-rule></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithoutACondition: StoryObj<Args> = { args: { conditions: [], note: 'When the sun sets: blinds down, lights 40 %.' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
