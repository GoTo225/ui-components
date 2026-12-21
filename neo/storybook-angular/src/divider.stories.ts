import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoDivider } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoDivider>;

const meta: Meta<Args> = {
  title: 'Layout/Divider',
  component: NeoDivider,
  ...describeAngular('neo-divider'),
  args: { vertical: false },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-divider ${bind(args)}>or</neo-divider></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Plain: StoryObj<Args> = {};

export const Upright: StoryObj<Args> = { args: { vertical: true } };
