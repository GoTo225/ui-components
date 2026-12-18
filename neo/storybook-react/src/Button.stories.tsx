import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton } from '@stuff-by-toby/neo-react';
import { icons } from '../../storybook-shared/describe';
import { describeReact } from './describe';
import { Icon } from './Icon';

type Args = ComponentProps<typeof NeoButton> & { text: string };

const meta: Meta<Args> = {
  title: 'Button',
  ...describeReact('neo-button'),
  args: { text: 'Save', variant: 'default', type: 'button', iconOnly: false, disabled: false },
  render: ({ text, ...args }) => <NeoButton {...args}>{text}</NeoButton>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Variants: StoryObj<Args> = {
  render: () => (
    <div className="row">
      <NeoButton>Default</NeoButton>
      <NeoButton variant="primary">Primary</NeoButton>
      <NeoButton variant="quiet">Quiet</NeoButton>
      <NeoButton disabled>Disabled</NeoButton>
    </div>
  ),
};

export const IconOnly: StoryObj<Args> = {
  render: () => <NeoButton iconOnly aria-label="More"><Icon path={icons.more} /></NeoButton>,
};
