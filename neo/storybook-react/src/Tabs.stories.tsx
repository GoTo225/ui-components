import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCard, NeoTabs } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { scheduleTabs } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTabs>;

const meta: Meta<Args> = {
  title: 'Layout/Tabs',
  ...describeReact('neo-tabs'),
  args: { label: 'Schedule', tabs: scheduleTabs, value: 'day', onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoTabs {...args}><NeoCard data-tab="day" heading="Comfort from 06:30" note="Holds 21.5° until 22:00." /><NeoCard data-tab="week" heading="Away on Saturday" note="Eco all day." /><NeoCard data-tab="month" heading="Holiday from the 27th" note="Frost protection only." /></NeoTabs></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Week: StoryObj<Args> = { args: { value: 'week' } };
