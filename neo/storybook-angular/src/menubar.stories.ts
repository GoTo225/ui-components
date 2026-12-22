import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoMenubar } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { menubarEntries } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoMenubar, 'neoSelect'>> & { neoSelect: () => void };

const meta: Meta<Args> = {
  title: 'Navigation/Menubar',
  component: NeoMenubar,
  ...describeAngular('neo-menubar'),
  args: { label: 'Home app', entries: menubarEntries, neoSelect: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 900px; min-height: 360px"><neo-menubar ${bind(args)}><b slot="start" style="padding-inline: 8px">Home</b></neo-menubar></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
