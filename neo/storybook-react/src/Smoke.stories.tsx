import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSmoke } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { detectors } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSmoke>;

const meta: Meta<Args> = {
  title: 'Smart home/Smoke and CO alarms',
  ...describeReact('neo-smoke'),
  args: { label: 'Smoke alarms', detectors, disabled: false, flat: false, onTest: fn(), onHush: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoSmoke {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Alarm: StoryObj<Args> = { args: { detectors: detectors.map((one, i) => (i === 1 ? { ...one, state: 'co' as const } : one)) } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
