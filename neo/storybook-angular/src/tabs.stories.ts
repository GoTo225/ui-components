import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NeoCard, NeoTabs } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { scheduleTabs } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoTabs> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Layout/Tabs',
  component: NeoTabs,
  decorators: [moduleMetadata({ imports: [NeoCard] })],
  ...describeAngular('neo-tabs'),
  args: { label: 'Schedule', tabs: scheduleTabs, value: 'day', input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-tabs ${bind(args)}><neo-card data-tab="day" heading="Comfort from 06:30" note="Holds 21.5° until 22:00."></neo-card><neo-card data-tab="week" heading="Away on Saturday" note="Eco all day."></neo-card><neo-card data-tab="month" heading="Holiday from the 27th" note="Frost protection only."></neo-card></neo-tabs></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Week: StoryObj<Args> = { args: { value: 'week' } };
