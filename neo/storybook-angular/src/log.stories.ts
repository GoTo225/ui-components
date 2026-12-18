import type { Meta, StoryObj } from '@storybook/angular';
import { NeoLog } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { entries } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoLog> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Dashboard/Log',
  component: NeoLog,
  ...describeAngular('neo-log'),
  args: { label: 'Event log', entries, following: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-log ${bind(args)}></neo-log></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Following: StoryObj<Args> = { args: { following: true } };

export const Empty: StoryObj<Args> = { args: { entries: [] } };
