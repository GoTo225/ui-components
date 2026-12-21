import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoSplitter } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoSplitter> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Layout/Splitter',
  component: NeoSplitter,
  ...describeAngular('neo-splitter'),
  args: { label: 'Rooms and details', value: 45, min: 15, vertical: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-splitter ${bind(args)}><div slot="start"><b>Rooms</b></div><div slot="end"><b>Details</b></div></neo-splitter></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Vertical: StoryObj<Args> = { args: { vertical: true } };
