import type { Meta, StoryObj } from '@storybook/angular';
import { NeoColorPicker } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoColorPicker> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Colour picker',
  component: NeoColorPicker,
  ...describeAngular('neo-color-picker'),
  args: { label: 'Lamp colour', value: '#DDA33C', inline: false, labelStyle: 'above', hint: '', error: '', fix: '', name: 'lamp', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-color-picker ${bind(args)}></neo-color-picker></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const OnThePage: StoryObj<Args> = { args: { inline: true } };

export const NothingChosen: StoryObj<Args> = { args: { value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'This lamp cannot show black', value: '#000000' } };

export const Disabled: StoryObj<Args> = { args: { inline: true, disabled: true } };
