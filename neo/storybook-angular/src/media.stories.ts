import type { Meta, StoryObj } from '@storybook/angular';
import { NeoMedia } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { coverArt, outputs, mediaSources, soundModes } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoMedia, 'neoPrevious' | 'neoNext'>> & Record<'input' | 'change' | 'neoPrevious' | 'neoNext', () => void>;

const meta: Meta<Args> = {
  title: 'Smart home/Media',
  component: NeoMedia,
  ...describeAngular('neo-media'),
  args: { picture: coverArt, icon: 'speaker', heading: 'Slow Harbour', note: 'The Lantern Trio', status: 'Playing on Kitchen speaker', playing: true, volume: 35, muted: false, output: 'kitchen', outputs, label: 'Kitchen speaker', disabled: false, flat: false, input: fn(), change: fn(), neoPrevious: fn(), neoNext: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-media ${bind(args)}></neo-media></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Paused: StoryObj<Args> = { args: { playing: false, status: 'Paused' } };

export const Television: StoryObj<Args> = { args: { label: 'Living room TV', icon: 'tv', picture: '', heading: 'The Long Winter', note: 'Season 2, part 4', status: 'Playing on Living room TV', output: 'tv' } };

export const Muted: StoryObj<Args> = { args: { muted: true } };

export const Soundbar: StoryObj<Args> = { args: { label: 'Living room soundbar', icon: 'tv', picture: '', heading: 'Living room', note: 'News at 20:00', status: '', playing: false, volume: 22, outputs: [], sources: mediaSources, source: 'tv', sounds: soundModes, sound: 'film', voice: true } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
