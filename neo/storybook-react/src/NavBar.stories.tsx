import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoIcon, NeoNavBar } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { places } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoNavBar>;

const meta: Meta<Args> = {
  title: 'Navigation/NavBar',
  ...describeReact('neo-nav-bar'),
  args: { label: 'Main', items: places, value: 'overview', onNavigate: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 1100 }}><NeoNavBar {...args}><b slot="brand">Home</b><NeoButton slot="actions" iconOnly aria-label="Notifications"><NeoIcon name="bell" /></NeoButton></NeoNavBar></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Too narrow for the places: they go behind the Menu button. */
export const Phone: StoryObj<Args> = { render: (args) => <div style={{ maxWidth: 360 }}><NeoNavBar {...args}><b slot="brand">Home</b></NeoNavBar></div> };
