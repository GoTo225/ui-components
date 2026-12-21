import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoIcon, NeoSheet, type NeoSheetElement } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { sheetActions } from '../../storybook-shared/examples';
import { describeReact } from './describe';
import { openNext } from './overlay';

type Args = ComponentProps<typeof NeoSheet>;

const close = (event: { currentTarget: Element }) => (event.currentTarget.closest('neo-sheet') as NeoSheetElement).close();

const meta: Meta<Args> = {
  title: 'Overlays/Sheet',
  ...describeReact('neo-sheet'),
  args: { heading: 'Kitchen', persistent: false, open: false, onOpen: fn(), onClose: fn() },
  render: (args) => (
    <div>
      <NeoButton onClick={openNext}>Room actions</NeoButton>
      <NeoSheet {...args}>
        <div className="sheet-actions">
          {sheetActions.map((action) => (
            <button key={action.label} type="button" onClick={close}><NeoIcon name={action.icon} />{action.label}</button>
          ))}
        </div>
        <NeoButton slot="footer" onClick={close}>Done</NeoButton>
      </NeoSheet>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};
