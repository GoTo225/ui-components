import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoBoard, NeoSpanChart, NeoStat, NeoWidget } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { layout, spans } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoBoard>;

const meta: Meta<Args> = {
  title: 'Dashboard/Board',
  ...describeReact('neo-board'),
  args: { label: 'Dashboard', layout, editing: false, onInput: fn(), onChange: fn() },
  render: (args) => (
    <NeoBoard {...args}>
      <NeoWidget data-key="energy" heading="Energy" note="This week"><NeoStat value={44.8} unit="kWh" /></NeoWidget>
      <NeoWidget data-key="cost" heading="Cost" note="This week"><NeoStat value={13.89} unit="€" /></NeoWidget>
      <NeoWidget data-key="indoor" heading="Indoors" note="Average"><NeoStat value={20.6} unit="°C" /></NeoWidget>
      <NeoWidget data-key="rooms" heading="Rooms" note="Coldest to warmest"><NeoSpanChart label="Rooms" spans={spans} unit="°" digits={1} /></NeoWidget>
    </NeoBoard>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Editing: StoryObj<Args> = { args: { editing: true } };
