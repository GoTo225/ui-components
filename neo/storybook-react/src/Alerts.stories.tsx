import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoAlerts } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { alerts } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoAlerts>;

const meta: Meta<Args> = {
  title: 'Dashboard/Alerts',
  ...describeReact('neo-alerts'),
  args: { label: 'Needs attention', alerts, onAction: fn() },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoAlerts {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const AllSettled: StoryObj<Args> = { args: { alerts: [] } };
