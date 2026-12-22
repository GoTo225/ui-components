import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoTimeline } from '@stuff-by-toby/neo-react';
import { deviceDay, heatingDay } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTimeline>;

const meta: Meta<Args> = {
  title: 'Data display/Timeline',
  ...describeReact('neo-timeline'),
  args: { label: 'Heating today', items: heatingDay },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoTimeline {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** An icon in each dot; the one happening now beats softly. */
export const Icons: StoryObj<Args> = { args: { label: 'Devices today', items: deviceDay } };
