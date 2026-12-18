import type { Meta, StoryObj } from '@storybook/angular';
import { NeoIcon } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoIcon>;

const meta: Meta<Args> = {
  title: 'Icon',
  component: NeoIcon,
  ...describeAngular('neo-icon'),
  args: { name: 'lamp', label: 'Lamp' },
  render: (args) => ({ props: args, template: `<div style="max-width: 60px"><neo-icon ${bind(args)}></neo-icon></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
