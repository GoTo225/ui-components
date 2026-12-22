import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoTimeline } from '@stuff-by-toby/neo-angular';
import { deviceDay, heatingDay } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoTimeline> & Record<string, unknown>;

const meta: Meta<Args> = {
  title: 'Data display/Timeline',
  component: NeoTimeline,
  ...describeAngular('neo-timeline'),
  args: { label: 'Heating today', items: heatingDay },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-timeline ${bind(args)}></neo-timeline></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** An icon in each dot; the one happening now beats softly. */
export const Icons: StoryObj<Args> = { args: { label: 'Devices today', items: deviceDay } };
