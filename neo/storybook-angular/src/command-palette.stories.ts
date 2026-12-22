import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NeoButton, NeoCommandPalette } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { commands } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';
import { overlayProps } from './overlay';

type Args = Partial<Omit<NeoCommandPalette, 'neoSelect' | 'neoOpen' | 'neoClose'>> & Record<'neoSelect' | 'neoOpen' | 'neoClose', () => void>;

const meta: Meta<Args> = {
  title: 'Navigation/CommandPalette',
  component: NeoCommandPalette,
  decorators: [moduleMetadata({ imports: [NeoButton] })],
  ...describeAngular('neo-command-palette'),
  args: { commands, hotkey: 'k', placeholder: 'Search commands and rooms', heading: '', open: false, neoSelect: fn(), neoOpen: fn(), neoClose: fn() },
  render: (args) => ({ props: { ...args, ...overlayProps }, template: `<div><neo-button (click)="openNext($event)">Search (Ctrl K)</neo-button><neo-command-palette ${bind(args)}></neo-command-palette></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
