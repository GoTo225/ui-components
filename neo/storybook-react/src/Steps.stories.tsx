import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSteps } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { setupSteps } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSteps>;

const meta: Meta<Args> = {
  title: 'Navigation/Steps',
  ...describeReact('neo-steps'),
  args: { label: 'Adding a device', items: setupSteps, value: 'name', linear: true, readonly: false, onChange: fn() },
  render: (args) => <div style={{ maxWidth: 760 }}><NeoSteps {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Any step can be chosen. */
export const Free: StoryObj<Args> = { args: { linear: false } };

/** Too narrow for every label: only the current step keeps its words. */
export const Phone: StoryObj<Args> = { render: (args) => <div style={{ maxWidth: 340 }}><NeoSteps {...args} /></div> };
