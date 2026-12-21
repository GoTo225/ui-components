import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NeoAccordion, NeoAccordionItem } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoAccordion>;

const meta: Meta<Args> = {
  title: 'Layout/Accordion',
  component: NeoAccordion,
  decorators: [moduleMetadata({ imports: [NeoAccordionItem] })],
  ...describeAngular('neo-accordion'),
  args: { multiple: false },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-accordion ${bind(args)}><neo-accordion-item heading="When does Eco start?" [open]="true">Thirty minutes after the last person leaves.</neo-accordion-item><neo-accordion-item heading="What does frost protection do?">It keeps every room above 7°.</neo-accordion-item><neo-accordion-item heading="Can guests change the heating?" [disabled]="true">Only in the rooms you share with them.</neo-accordion-item></neo-accordion></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Multiple: StoryObj<Args> = { args: { multiple: true } };
