import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NeoFieldset, NeoSwitch } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoFieldset, 'neoToggle'>> & Record<'neoToggle', () => void>;

const meta: Meta<Args> = {
  title: 'Layout/Fieldset',
  component: NeoFieldset,
  decorators: [moduleMetadata({ imports: [NeoSwitch] })],
  ...describeAngular('neo-fieldset'),
  args: { legend: 'Night rules', collapsible: false, collapsed: false, neoToggle: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-fieldset ${bind(args)}><neo-switch [checked]="true">Lower at night</neo-switch><neo-switch>Mute alerts</neo-switch></neo-fieldset></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Collapsible: StoryObj<Args> = { args: { collapsible: true } };

export const Collapsed: StoryObj<Args> = { args: { collapsible: true, collapsed: true } };
