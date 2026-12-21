import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoLevelTile } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { freshener } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoLevelTile>;

const meta: Meta<Args> = {
  title: 'Smart home/Level tile',
  ...describeReact('neo-level-tile'),
  args: { label: 'Hall air freshener', levels: freshener, level: 'light', note: 'Refill at 12 %, about 3 weeks left', disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoLevelTile {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
