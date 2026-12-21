import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoConfirmPopup } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoConfirmPopup, 'neoConfirm' | 'neoOpen' | 'neoClose'>> & Record<'neoConfirm' | 'neoOpen' | 'neoClose', () => void>;

const meta: Meta<Args> = {
  title: 'Overlays/Confirm popup',
  component: NeoConfirmPopup,
  ...describeAngular('neo-confirm-popup'),
  args: { question: 'Remove the kitchen sensor?', confirm: 'Remove', cancel: 'Keep it', danger: true, align: 'start', neoConfirm: fn(), neoOpen: fn(), neoClose: fn() },
  render: (args) => ({
    props: args,
    template: `<div class="room"><neo-confirm-popup ${bind(args)}>
  <neo-button slot="trigger">Remove sensor</neo-button>
</neo-confirm-popup></div>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NotDangerous: StoryObj<Args> = { args: { question: 'Restart the hub now?', confirm: 'Restart', cancel: 'Later', danger: false } };
