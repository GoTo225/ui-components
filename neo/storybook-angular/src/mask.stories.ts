import type { Meta, StoryObj } from '@storybook/angular';
import { NeoMask } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoMask> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Mask',
  component: NeoMask,
  ...describeAngular('neo-mask'),
  args: { label: 'Serial number', mask: 'AA-99-99', value: 'NK-40-72', placeholder: 'AB-12-34', readonly: false, labelStyle: 'above', hint: '', error: '', fix: '', name: 'serial', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-mask ${bind(args)}></neo-mask></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Phone: StoryObj<Args> = { args: { label: 'Phone', mask: '(999) 999-9999', value: '5550123456', placeholder: '(555) 012-3456' } };

export const WithError: StoryObj<Args> = { args: { error: 'This device is registered already' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
