import type { Meta, StoryObj } from '@storybook/angular';
import { NeoSmoke } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { detectors } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoSmoke, 'neoTest' | 'neoHush'>> & Record<'neoTest' | 'neoHush', () => void>;

const meta: Meta<Args> = {
  title: 'Smart home/Smoke and CO alarms',
  component: NeoSmoke,
  ...describeAngular('neo-smoke'),
  args: { label: 'Smoke alarms', detectors, disabled: false, flat: false, neoTest: fn(), neoHush: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-smoke ${bind(args)}></neo-smoke></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Alarm: StoryObj<Args> = { args: { detectors: detectors.map((one, i) => (i === 1 ? { ...one, state: 'co' as const } : one)) } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
