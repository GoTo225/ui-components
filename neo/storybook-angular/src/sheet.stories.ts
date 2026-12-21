import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoSheet } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { sheetActions } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';
import { overlayProps } from './overlay';

type Args = Partial<Omit<NeoSheet, 'neoOpen' | 'neoClose'>> & Record<'neoOpen' | 'neoClose', () => void>;

const meta: Meta<Args> = {
  title: 'Overlays/Sheet',
  component: NeoSheet,
  ...describeAngular('neo-sheet'),
  args: { heading: 'Kitchen', persistent: false, open: false, neoOpen: fn(), neoClose: fn() },
  render: (args) => ({
    props: { ...args, ...overlayProps },
    template: `<div>
  <neo-button (click)="openNext($event)">Room actions</neo-button>
  <neo-sheet ${bind(args)}>
    <div class="sheet-actions">
${sheetActions.map((action) => `      <button type="button" (click)="closeAround($event, 'neo-sheet')"><neo-icon name="${action.icon}"></neo-icon>${action.label}</button>`).join('\n')}
    </div>
    <neo-button slot="footer" (click)="closeAround($event, 'neo-sheet')">Done</neo-button>
  </neo-sheet>
</div>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
