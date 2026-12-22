import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoBottomBar } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { phonePlaces } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoBottomBar>;

const meta: Meta<Args> = {
  title: 'Navigation/BottomBar',
  ...describeReact('neo-bottom-bar'),
  args: { label: 'Main', items: phonePlaces, value: 'home', fixed: false, onNavigate: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoBottomBar {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Three places, the fewest it is for. */
export const Three: StoryObj<Args> = { args: { items: phonePlaces.slice(0, 3) } };
