import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoDialog, type NeoDialogElement } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';
import { openNext } from './overlay';

type Args = ComponentProps<typeof NeoDialog>;

const meta: Meta<Args> = {
  title: 'Overlays/Dialog',
  ...describeReact('neo-dialog'),
  args: { heading: 'Delete this room?', alert: true, persistent: false, open: false, onOpen: fn(), onClose: fn() },
  render: (args) => (
    <div>
      <NeoButton onClick={openNext}>Delete room</NeoButton>
      <NeoDialog {...args}>
        Its schedule and history are removed. Devices stay paired.
        <NeoButton slot="actions" variant="danger" onClick={(event) => (event.currentTarget.closest('neo-dialog') as NeoDialogElement).close()}>Delete room</NeoButton>
        <NeoButton slot="actions" autoFocus onClick={(event) => (event.currentTarget.closest('neo-dialog') as NeoDialogElement).close()}>Keep it</NeoButton>
      </NeoDialog>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Persistent: StoryObj<Args> = { args: { persistent: true } };

export const Information: StoryObj<Args> = {
  args: { heading: 'Firmware 4.2 is ready', alert: false },
  render: (args) => (
    <div>
      <NeoButton onClick={openNext}>What is new?</NeoButton>
      <NeoDialog {...args}>
        The thermostat learns faster after a holiday, and the display dims at night.
        <NeoButton slot="actions" variant="primary" onClick={(event) => (event.currentTarget.closest('neo-dialog') as NeoDialogElement).close()}>Got it</NeoButton>
      </NeoDialog>
    </div>
  ),
};
