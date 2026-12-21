import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoConfirmPopup } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoConfirmPopup>;

const meta: Meta<Args> = {
  title: 'Overlays/Confirm popup',
  ...describeReact('neo-confirm-popup'),
  args: { question: 'Remove the kitchen sensor?', confirm: 'Remove', cancel: 'Keep it', danger: true, align: 'start', onConfirm: fn(), onOpen: fn(), onClose: fn() },
  render: (args) => (
    <div className="room">
      <NeoConfirmPopup {...args}>
        <NeoButton slot="trigger">Remove sensor</NeoButton>
      </NeoConfirmPopup>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NotDangerous: StoryObj<Args> = { args: { question: 'Restart the hub now?', confirm: 'Restart', cancel: 'Later', danger: false } };
