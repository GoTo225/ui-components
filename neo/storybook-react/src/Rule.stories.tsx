import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoRule } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { triggers, conditions, actions } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoRule>;

const meta: Meta<Args> = {
  title: 'Smart home/Rule',
  ...describeReact('neo-rule'),
  args: { label: 'Evening', trigger: 'sunset', triggers, condition: 'home', conditions, action: 'evening', actions, active: true, note: 'When the sun sets and someone is home: blinds down, lights 40 %.', disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 960 }}><NeoRule {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithoutACondition: StoryObj<Args> = { args: { conditions: [], note: 'When the sun sets: blinds down, lights 40 %.' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
