import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoFileDrop } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoFileDrop>;

const meta: Meta<Args> = {
  title: 'Forms/File drop',
  ...describeReact('neo-file-drop'),
  args: { label: 'Floor plans', prompt: 'Drop a floor plan here', note: 'or choose a PNG or PDF', accept: '.pdf,image/png', multiple: true, maxSize: 2000000, files: [], hint: '', error: '', fix: '', name: 'plans', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoFileDrop {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithFiles: StoryObj<Args> = { args: { files: [new File(['x'.repeat(48200)], 'ground-floor.pdf'), new File(['x'.repeat(1300)], 'upstairs.png')] } };

export const WithError: StoryObj<Args> = { args: { error: 'The last upload failed' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
