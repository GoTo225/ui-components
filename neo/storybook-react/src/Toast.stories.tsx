import type { ComponentProps, MouseEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoToast, type NeoToastElement } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { toasts } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoToast>;

const say = (event: MouseEvent, at: number) => {
  const { text, button: _button, ...options } = toasts[at]!;
  (event.currentTarget.parentElement!.querySelector('neo-toast') as NeoToastElement).show(text, options);
};

const meta: Meta<Args> = {
  title: 'Overlays/Toast',
  ...describeReact('neo-toast'),
  args: { position: 'bottom', onToastAction: fn() },
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {toasts.map((toast, at) => <NeoButton key={toast.text} onClick={(event) => say(event, at)}>{toast.button}</NeoButton>)}
      <NeoToast {...args} />
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const AtTheTop: StoryObj<Args> = { args: { position: 'top' } };
