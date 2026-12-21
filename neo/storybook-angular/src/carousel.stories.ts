import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NeoCard, NeoCarousel } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCarousel> & { change: () => void };

const meta: Meta<Args> = {
  title: 'Layout/Carousel',
  component: NeoCarousel,
  decorators: [moduleMetadata({ imports: [NeoCard] })],
  ...describeAngular('neo-carousel'),
  args: { label: 'Scenes', index: 0, change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-carousel ${bind(args)}><neo-card heading="Good morning" note="Blinds up, bathroom warm"></neo-card><neo-card heading="Leaving home" note="Lights off, doors locked"></neo-card><neo-card heading="Movie night" note="Lights dim, TV on"></neo-card></neo-carousel></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Second: StoryObj<Args> = { args: { index: 1 } };
