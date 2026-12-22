import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NeoButton, NeoIcon, NeoTieredMenu } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { addEntries } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoTieredMenu, 'neoSelect' | 'neoOpen' | 'neoClose'>> & Record<'neoSelect' | 'neoOpen' | 'neoClose', () => void>;

const meta: Meta<Args> = {
  title: 'Navigation/TieredMenu',
  component: NeoTieredMenu,
  decorators: [moduleMetadata({ imports: [NeoButton, NeoIcon] })],
  ...describeAngular('neo-tiered-menu'),
  args: { entries: addEntries, open: false, align: 'start', label: '', neoSelect: fn(), neoOpen: fn(), neoClose: fn() },
  render: (args) => ({ props: args, template: `<div style="min-height: 360px"><neo-tiered-menu ${bind(args)}><neo-button slot="trigger"><neo-icon name="plus"></neo-icon>Add</neo-button></neo-tiered-menu></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
