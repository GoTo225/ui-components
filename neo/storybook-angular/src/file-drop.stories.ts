import type { Meta, StoryObj } from '@storybook/angular';
import { NeoFileDrop } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoFileDrop> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/File drop',
  component: NeoFileDrop,
  ...describeAngular('neo-file-drop'),
  args: { label: 'Floor plans', prompt: 'Drop a floor plan here', note: 'or choose a PNG or PDF', accept: '.pdf,image/png', multiple: true, maxSize: 2000000, files: [], hint: '', error: '', fix: '', name: 'plans', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-file-drop ${bind(args)}></neo-file-drop></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithFiles: StoryObj<Args> = { args: { files: [new File(['x'.repeat(48200)], 'ground-floor.pdf'), new File(['x'.repeat(1300)], 'upstairs.png')] } };

export const WithError: StoryObj<Args> = { args: { error: 'The last upload failed' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
