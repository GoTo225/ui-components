import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoDrawer, NeoField, NeoSwitch, type NeoDrawerElement } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';
import { openNext } from './overlay';

type Args = ComponentProps<typeof NeoDrawer>;

const meta: Meta<Args> = {
  title: 'Overlays/Drawer',
  ...describeReact('neo-drawer'),
  args: { heading: 'Study radiator', side: 'end', persistent: false, open: false, onOpen: fn(), onClose: fn() },
  render: (args) => (
    <div>
      <NeoButton onClick={openNext}>Radiator settings</NeoButton>
      <NeoDrawer {...args}>
        <div style={{ display: 'grid', gap: 18 }}>
          <NeoField label="Name" value="Study radiator" />
          <NeoSwitch checked>Child lock</NeoSwitch>
          <NeoSwitch>Open window detection</NeoSwitch>
        </div>
        <NeoButton slot="footer" variant="primary" onClick={(event) => (event.currentTarget.closest('neo-drawer') as NeoDrawerElement).close()}>Save settings</NeoButton>
      </NeoDrawer>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const FromTheStart: StoryObj<Args> = { args: { side: 'start' } };
