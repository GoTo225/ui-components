import type { Meta, StoryObj } from '@storybook/angular';
import { NeoFireplace } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { fireTimers } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoFireplace> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Fireplace',
  component: NeoFireplace,
  ...describeAngular('neo-fireplace'),
  args: { label: 'Fireplace', on: false, flame: 3, levels: 5, timers: fireTimers, timer: '2', note: 'Cold, pilot on', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-fireplace ${bind(args)}></neo-fireplace></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Burning: StoryObj<Args> = { args: { on: true, note: 'Living room, 21°' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
