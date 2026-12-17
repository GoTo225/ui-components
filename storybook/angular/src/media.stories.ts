import type { Meta, StoryObj } from '@storybook/angular';
import { NeoMedia } from 'neo-angular';
import { fn } from 'storybook/test';
import { outputs } from '../../shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoMedia, 'neoPrevious' | 'neoNext'>> & Record<'input' | 'change' | 'neoPrevious' | 'neoNext', () => void>;

const meta: Meta<Args> = {
  title: 'Smart home/Media',
  component: NeoMedia,
  ...describeAngular('neo-media'),
  args: { heading: 'Slow Harbour', note: 'The Lantern Trio', status: 'Playing on Kitchen speaker', playing: true, volume: 35, output: 'kitchen', outputs, label: 'Kitchen speaker', disabled: false, flat: false, input: fn(), change: fn(), neoPrevious: fn(), neoNext: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-media ${bind(args)}></neo-media></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Paused: StoryObj<Args> = { args: { playing: false, status: 'Paused' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
