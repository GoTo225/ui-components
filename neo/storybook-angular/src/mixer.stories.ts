import type { Meta, StoryObj } from '@storybook/angular';
import { NeoMixer } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { programmes } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoMixer> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Blender and mixer',
  component: NeoMixer,
  ...describeAngular('neo-mixer'),
  args: { label: 'Blender', programmes, programme: 'smoothie', speed: 6, speeds: 10, note: 'Smoothie, 60 s', running: false, pulsing: false, disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-mixer ${bind(args)}></neo-mixer></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Running: StoryObj<Args> = { args: { running: true } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
