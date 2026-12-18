import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCamera } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { picture } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoCamera, 'neoSnapshot'>> & Record<'input' | 'change' | 'neoSnapshot', () => void>;

const meta: Meta<Args> = {
  title: 'Smart home/Camera',
  component: NeoCamera,
  ...describeAngular('neo-camera'),
  args: { label: 'Front door', note: 'Front door, updated just now', paused: false, talking: false, ringing: false, viewOnly: false, offline: false, disabled: false, input: fn(), change: fn(), neoSnapshot: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-camera ${bind(args)}><img src="${picture}" alt=""></neo-camera></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Doorbell: StoryObj<Args> = { args: { ringing: true } };

export const OnlyToLook: StoryObj<Args> = { args: { viewOnly: true } };

export const Offline: StoryObj<Args> = { args: { offline: true, note: 'Last seen at 14:10' } };
