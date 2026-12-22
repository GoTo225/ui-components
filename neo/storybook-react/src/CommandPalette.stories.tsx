import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoCommandPalette } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { commands } from '../../storybook-shared/examples';
import { describeReact } from './describe';
import { openNext } from './overlay';

type Args = ComponentProps<typeof NeoCommandPalette>;

const meta: Meta<Args> = {
  title: 'Navigation/CommandPalette',
  ...describeReact('neo-command-palette'),
  args: { commands, hotkey: 'k', placeholder: 'Search commands and rooms', heading: '', open: false, onSelect: fn(), onOpen: fn(), onClose: fn() },
  render: (args) => <div><NeoButton onClick={openNext}>Search (Ctrl K)</NeoButton><NeoCommandPalette {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};
