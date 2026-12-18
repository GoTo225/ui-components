import type { Meta, StoryObj } from '@storybook/angular';
import { NeoTreeSelect } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { house } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoTreeSelect> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Tree select',
  component: NeoTreeSelect,
  ...describeAngular('neo-tree-select'),
  args: { label: 'Rooms to heat', value: ['hall', 'kitchen', 'living', 'study'], options: house, placeholder: 'Choose rooms', labelStyle: 'above', hint: '', error: '', fix: '', name: 'heat', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-tree-select ${bind(args)}></neo-tree-select></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { value: [] } };

export const WithError: StoryObj<Args> = { args: { error: 'The boiler is too small for that' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
