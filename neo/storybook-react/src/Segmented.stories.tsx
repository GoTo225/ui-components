import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSegmented } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSegmented>;

const meta: Meta<Args> = {
  title: 'Segmented',
  ...describeReact('neo-segmented'),
  args: { label: 'Time span', value: 'Week', options: ['Day', 'Week', 'Month'], name: 'span', disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 360 }}><NeoSegmented {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const OneNotAvailable: StoryObj<Args> = { args: { options: ['Day', 'Week', { value: 'Year', label: 'Year', disabled: true }] } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };

export const WithIcons: StoryObj<Args> = { args: { label: 'Show devices as', value: 'grid', options: [{ value: 'grid', label: 'Tiles', icon: 'grid' }, { value: 'list', label: 'List', icon: 'list' }] } };

/** A button group: only icons, each one a square. Hold and swipe, and the chosen one becomes a drop of glass. */
export const ButtonGroup: StoryObj<Args> = { args: { label: 'Text alignment', value: 'left', iconOnly: true, options: [{ value: 'left', label: 'Align left', icon: 'align-left' }, { value: 'center', label: 'Align centre', icon: 'align-center' }, { value: 'right', label: 'Align right', icon: 'align-right' }] } };
