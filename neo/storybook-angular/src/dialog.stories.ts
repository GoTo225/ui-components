import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoDialog } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';
import { overlayProps } from './overlay';

type Args = Partial<Omit<NeoDialog, 'neoOpen' | 'neoClose'>> & Record<'neoOpen' | 'neoClose', () => void>;

const meta: Meta<Args> = {
  title: 'Overlays/Dialog',
  component: NeoDialog,
  ...describeAngular('neo-dialog'),
  args: { heading: 'Delete this room?', alert: true, persistent: false, open: false, neoOpen: fn(), neoClose: fn() },
  render: (args) => ({
    props: { ...args, ...overlayProps },
    template: `<div>
  <neo-button (click)="openNext($event)">Delete room</neo-button>
  <neo-dialog ${bind(args)}>
    Its schedule and history are removed. Devices stay paired.
    <neo-button slot="actions" variant="danger" (click)="closeAround($event, 'neo-dialog')">Delete room</neo-button>
    <neo-button slot="actions" autofocus (click)="closeAround($event, 'neo-dialog')">Keep it</neo-button>
  </neo-dialog>
</div>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Persistent: StoryObj<Args> = { args: { persistent: true } };

export const Information: StoryObj<Args> = {
  args: { heading: 'Firmware 4.2 is ready', alert: false },
  render: (args) => ({
    props: { ...args, ...overlayProps },
    template: `<div>
  <neo-button (click)="openNext($event)">What is new?</neo-button>
  <neo-dialog ${bind(args)}>
    The thermostat learns faster after a holiday, and the display dims at night.
    <neo-button slot="actions" variant="primary" (click)="closeAround($event, 'neo-dialog')">Got it</neo-button>
  </neo-dialog>
</div>`,
  }),
};
