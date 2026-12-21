import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCard, NeoCarousel } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCarousel>;

const meta: Meta<Args> = {
  title: 'Layout/Carousel',
  ...describeReact('neo-carousel'),
  args: { label: 'Scenes', index: 0, onChange: fn() },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoCarousel {...args}><NeoCard heading="Good morning" note="Blinds up, bathroom warm" /><NeoCard heading="Leaving home" note="Lights off, doors locked" /><NeoCard heading="Movie night" note="Lights dim, TV on" /></NeoCarousel></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Second: StoryObj<Args> = { args: { index: 1 } };
