import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoLight } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { colors } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoLight>;

const meta: Meta<Args> = {
  title: 'Smart home/Light',
  ...describeReact('neo-light'),
  args: { label: 'Ceiling light', on: true, brightness: 70, color: '#FFC873', colors, disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoLight {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Off: StoryObj<Args> = { args: { on: false } };

export const OnlyWhite: StoryObj<Args> = { args: { colors: [] } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
