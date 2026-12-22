import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoScrollTop } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoScrollTop>;

const meta: Meta<Args> = {
  title: 'Navigation/ScrollTop',
  component: NeoScrollTop,
  ...describeAngular('neo-scroll-top'),
  args: { threshold: 200 },
  render: (args) => ({ props: args, template: `<div style="height: 1800px"><p>Scroll down: the button comes up in the corner.</p><neo-scroll-top ${bind(args)}></neo-scroll-top></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
