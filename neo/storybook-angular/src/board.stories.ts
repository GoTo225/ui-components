import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NeoBoard, NeoSpanChart, NeoStat, NeoWidget } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { layout, spans } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoBoard> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Dashboard/Board',
  component: NeoBoard,
  decorators: [moduleMetadata({ imports: [NeoSpanChart, NeoStat, NeoWidget] })],
  ...describeAngular('neo-board'),
  args: { label: 'Dashboard', layout, editing: false, input: fn(), change: fn() },
  render: (args) => ({
    props: { ...args, spans },
    template: `<neo-board ${bind(args)}>
  <neo-widget data-key="energy" heading="Energy" note="This week"><neo-stat [value]="44.8" unit="kWh"></neo-stat></neo-widget>
  <neo-widget data-key="cost" heading="Cost" note="This week"><neo-stat [value]="13.89" unit="€"></neo-stat></neo-widget>
  <neo-widget data-key="indoor" heading="Indoors" note="Average"><neo-stat [value]="20.6" unit="°C"></neo-stat></neo-widget>
  <neo-widget data-key="rooms" heading="Rooms" note="Coldest to warmest"><neo-span-chart label="Rooms" [spans]="spans" unit="°" [digits]="1"></neo-span-chart></neo-widget>
</neo-board>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Editing: StoryObj<Args> = { args: { editing: true } };
