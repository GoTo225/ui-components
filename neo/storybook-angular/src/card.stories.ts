import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NeoButton, NeoCard, NeoSwitch } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCard>;

const meta: Meta<Args> = {
  title: 'Layout/Card',
  component: NeoCard,
  decorators: [moduleMetadata({ imports: [NeoSwitch, NeoButton] })],
  ...describeAngular('neo-card'),
  args: { heading: 'Living room', note: '21.5°, humidity 44%', depth: 'high', compact: false },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-card ${bind(args)}><neo-switch [checked]="true">Night mode</neo-switch><neo-button slot="actions">Details</neo-button><neo-button slot="actions" variant="primary">Comfort</neo-button></neo-card></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Low: StoryObj<Args> = { args: { depth: 'low' } };

export const Sunk: StoryObj<Args> = { args: { depth: 'sunk', heading: 'Today', note: 'Nothing happened yet.' } };

export const Compact: StoryObj<Args> = { args: { compact: true } };
