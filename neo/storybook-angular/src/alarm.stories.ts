import type { Meta, StoryObj } from '@storybook/angular';
import { NeoAlarm } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoAlarm> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Alarm',
  component: NeoAlarm,
  ...describeAngular('neo-alarm'),
  args: { label: 'Alarm', mode: 'home', note: 'You can move freely inside.', ringing: false, disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-alarm ${bind(args)}></neo-alarm></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Ringing: StoryObj<Args> = { args: { ringing: true, note: 'Motion in the hall at 02:14' } };

export const Off: StoryObj<Args> = { args: { mode: 'off', note: 'All six doors and windows are closed.' } };
