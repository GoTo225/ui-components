import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoPanel } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoPanel, 'neoToggle'>> & Record<'neoToggle', () => void>;

const meta: Meta<Args> = {
  title: 'Layout/Panel',
  component: NeoPanel,
  ...describeAngular('neo-panel'),
  args: { heading: 'Water heater', collapsible: true, collapsed: false, neoToggle: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-panel ${bind(args)}><p style="margin: 0">Heats to 55° every morning and rests while nobody is home.</p></neo-panel></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Collapsed: StoryObj<Args> = { args: { collapsed: true } };

export const Fixed: StoryObj<Args> = { args: { collapsible: false } };
