import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoScrollArea } from '@stuff-by-toby/neo-angular';
import { events } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoScrollArea>;

const meta: Meta<Args> = {
  title: 'Layout/Scroll area',
  component: NeoScrollArea,
  ...describeAngular('neo-scroll-area'),
  args: { label: 'Events', backToTop: true },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-scroll-area ${bind(args)}><ul style="margin: 0; padding: 0; list-style: none">${events.map((event) => `<li style="padding: 12px 0; border-bottom: 1px solid var(--neo-edge)">${event}</li>`).join('')}</ul></neo-scroll-area></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
