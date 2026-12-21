import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoAccordion, NeoAccordionItem } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoAccordion>;

const meta: Meta<Args> = {
  title: 'Layout/Accordion',
  ...describeReact('neo-accordion'),
  args: { multiple: false },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoAccordion {...args}><NeoAccordionItem heading="When does Eco start?" open>Thirty minutes after the last person leaves.</NeoAccordionItem><NeoAccordionItem heading="What does frost protection do?">It keeps every room above 7°.</NeoAccordionItem><NeoAccordionItem heading="Can guests change the heating?" disabled>Only in the rooms you share with them.</NeoAccordionItem></NeoAccordion></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Multiple: StoryObj<Args> = { args: { multiple: true } };
