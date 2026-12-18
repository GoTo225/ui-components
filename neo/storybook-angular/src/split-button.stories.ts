import type { Meta, StoryObj } from '@storybook/angular';
import { NeoSplitButton } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { saves } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoSplitButton, 'neoSelect'>> & { text: string; neoSelect: () => void };

const meta: Meta<Args> = {
  title: 'Split button',
  component: NeoSplitButton,
  ...describeAngular('neo-split-button'),
  args: { text: 'Save', options: saves, variant: 'primary', type: 'button', moreLabel: 'More ways to save', disabled: false, neoSelect: fn() },
  render: (args) => ({ props: args, template: `<neo-split-button ${bind(args)}>{{ text }}</neo-split-button>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Default: StoryObj<Args> = { args: { variant: 'default' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
