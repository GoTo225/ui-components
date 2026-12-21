import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NeoButton, NeoDivider, NeoIcon, NeoToggleButton, NeoToolbar } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoToolbar>;

const meta: Meta<Args> = {
  title: 'Layout/Toolbar',
  component: NeoToolbar,
  decorators: [moduleMetadata({ imports: [NeoToggleButton, NeoIcon, NeoDivider, NeoButton] })],
  ...describeAngular('neo-toolbar'),
  args: { label: 'Floor plan', vertical: false },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-toolbar ${bind(args)}><neo-toggle-button [iconOnly]="true" aria-label="Select" [pressed]="true"><neo-icon name="move"></neo-icon></neo-toggle-button><neo-toggle-button [iconOnly]="true" aria-label="Draw walls"><neo-icon name="grid"></neo-icon></neo-toggle-button><neo-divider [vertical]="true"></neo-divider><neo-button [iconOnly]="true" aria-label="Undo"><neo-icon name="back"></neo-icon></neo-button></neo-toolbar></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Upright: StoryObj<Args> = { args: { vertical: true } };
