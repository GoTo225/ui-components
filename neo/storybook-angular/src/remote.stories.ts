import type { Meta, StoryObj } from '@storybook/angular';
import { NeoRemote } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { sources } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoRemote, 'neoPress'>> & Record<'input' | 'change' | 'neoPress', () => void>;

const meta: Meta<Args> = {
  title: 'Smart home/Remote',
  component: NeoRemote,
  ...describeAngular('neo-remote'),
  args: { label: 'Living room TV', on: true, muted: false, channels: true, source: 'tv', sources, disabled: false, flat: false, input: fn(), change: fn(), neoPress: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-remote ${bind(args)}></neo-remote></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const StreamingStick: StoryObj<Args> = { args: { label: 'Streaming stick', on: undefined, channels: false, sources: [] } };

export const Off: StoryObj<Args> = { args: { on: false } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
