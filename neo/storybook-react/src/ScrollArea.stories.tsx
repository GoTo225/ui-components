import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoScrollArea } from '@stuff-by-toby/neo-react';
import { events } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoScrollArea>;

const meta: Meta<Args> = {
  title: 'Layout/Scroll area',
  ...describeReact('neo-scroll-area'),
  args: { label: 'Events', backToTop: true },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoScrollArea {...args}><ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>{events.map((event) => <li key={event} style={{ padding: '12px 0', borderBottom: '1px solid var(--neo-edge)' }}>{event}</li>)}</ul></NeoScrollArea></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};
