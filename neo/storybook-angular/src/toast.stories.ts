import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoToast } from '@stuff-by-toby/neo-angular';
import type { NeoToast as NeoToastElement } from '@stuff-by-toby/neo-elements';
import { fn } from 'storybook/test';
import { toasts } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoToast, 'neoToastAction'>> & Record<'neoToastAction', () => void>;

const say = (event: Event, at: number) => {
  const { text, button: _button, ...options } = toasts[at]!;
  ((event.currentTarget as Element).parentElement!.querySelector('neo-toast') as NeoToastElement).show(text, options);
};

const meta: Meta<Args> = {
  title: 'Overlays/Toast',
  component: NeoToast,
  ...describeAngular('neo-toast'),
  args: { position: 'bottom', neoToastAction: fn() },
  render: (args) => ({
    props: { ...args, say },
    template: `<div style="display: flex; flex-wrap: wrap; gap: 12px">
${toasts.map((toast, at) => `  <neo-button (click)="say($event, ${at})">${toast.button}</neo-button>`).join('\n')}
  <neo-toast ${bind(args)}></neo-toast>
</div>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const AtTheTop: StoryObj<Args> = { args: { position: 'top' } };
