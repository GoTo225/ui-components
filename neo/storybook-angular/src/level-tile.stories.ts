import type { Meta, StoryObj } from '@storybook/angular';
import { NeoLevelTile } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { freshener } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoLevelTile> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Level tile',
  component: NeoLevelTile,
  ...describeAngular('neo-level-tile'),
  args: { label: 'Hall air freshener', levels: freshener, level: 'light', note: 'Refill at 12 %, about 3 weeks left', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-level-tile ${bind(args)}></neo-level-tile></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
