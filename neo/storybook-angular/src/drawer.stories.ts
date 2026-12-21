import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoDrawer } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';
import { overlayProps } from './overlay';

type Args = Partial<Omit<NeoDrawer, 'neoOpen' | 'neoClose'>> & Record<'neoOpen' | 'neoClose', () => void>;

const meta: Meta<Args> = {
  title: 'Overlays/Drawer',
  component: NeoDrawer,
  ...describeAngular('neo-drawer'),
  args: { heading: 'Study radiator', side: 'end', persistent: false, open: false, neoOpen: fn(), neoClose: fn() },
  render: (args) => ({
    props: { ...args, ...overlayProps },
    template: `<div>
  <neo-button (click)="openNext($event)">Radiator settings</neo-button>
  <neo-drawer ${bind(args)}>
    <div style="display: grid; gap: 18px">
      <neo-field label="Name" value="Study radiator"></neo-field>
      <neo-switch checked>Child lock</neo-switch>
      <neo-switch>Open window detection</neo-switch>
    </div>
    <neo-button slot="footer" variant="primary" (click)="closeAround($event, 'neo-drawer')">Save settings</neo-button>
  </neo-drawer>
</div>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const FromTheStart: StoryObj<Args> = { args: { side: 'start' } };
