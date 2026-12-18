import type { Meta, StoryObj } from '@storybook/angular';
import { NeoScene } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoScene>;

const meta: Meta<Args> = {
  title: 'Smart home/Scene',
  component: NeoScene,
  ...describeAngular('neo-scene'),
  args: { label: 'Good night', note: 'All off, locked', icon: 'moon', active: false, disabled: false },
  render: (args) => ({ props: args, template: `<div style="max-width: 220px"><neo-scene ${bind(args)}></neo-scene></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Active: StoryObj<Args> = { args: { active: true } };
