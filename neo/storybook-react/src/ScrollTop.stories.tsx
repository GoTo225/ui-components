import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoScrollTop } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoScrollTop>;

const meta: Meta<Args> = {
  title: 'Navigation/ScrollTop',
  ...describeReact('neo-scroll-top'),
  args: { threshold: 200 },
  render: (args) => <div style={{ height: 1800 }}><p>Scroll down: the button comes up in the corner.</p><NeoScrollTop {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};
