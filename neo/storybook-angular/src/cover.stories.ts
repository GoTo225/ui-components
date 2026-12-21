import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCover } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCover> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Cover',
  component: NeoCover,
  ...describeAngular('neo-cover'),
  args: { label: 'Living room blind', kind: 'blind', closed: 55, tilt: 30, disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-cover ${bind(args)}></neo-cover></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Curtain: StoryObj<Args> = { args: { label: 'Bedroom curtain', kind: 'curtain', closed: 40 } };

export const GarageDoor: StoryObj<Args> = { args: { label: 'Garage door', kind: 'door', closed: 70 } };

export const Shutters: StoryObj<Args> = { args: { label: 'Bedroom shutters', kind: 'shutter', closed: 45 } };

export const Gate: StoryObj<Args> = { args: { label: 'Driveway gate', kind: 'gate', closed: 60 } };

export const Window: StoryObj<Args> = { args: { label: 'Roof window', kind: 'window', closed: 55 } };

export const Awning: StoryObj<Args> = { args: { label: 'Terrace awning', kind: 'awning', closed: 40 } };

export const Valve: StoryObj<Args> = { args: { label: 'Main water valve', kind: 'valve', closed: 30 } };

export const Pergola: StoryObj<Args> = { args: { label: 'Pergola', kind: 'pergola', closed: 50 } };

export const Closet: StoryObj<Args> = { args: { label: 'Bedroom closet', kind: 'closet', closed: 0, closing: false } };

export const Drawer: StoryObj<Args> = { args: { label: 'Desk drawer', kind: 'drawer', closed: 100 } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
