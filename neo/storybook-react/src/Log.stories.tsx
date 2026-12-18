import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoLog } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { entries } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoLog>;

const meta: Meta<Args> = {
  title: 'Dashboard/Log',
  ...describeReact('neo-log'),
  args: { label: 'Event log', entries, following: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoLog {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Following: StoryObj<Args> = { args: { following: true } };

export const Empty: StoryObj<Args> = { args: { entries: [] } };
