import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoList } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { roomList } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoList, 'neoSelect'>> & Record<string, unknown>;

const meta: Meta<Args> = {
  title: 'Data display/List',
  component: NeoList,
  ...describeAngular('neo-list'),
  args: { label: 'Rooms', items: roomList, actionable: false, flat: false, empty: '', neoSelect: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 440px"><neo-list ${bind(args)}></neo-list></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Every row can be pressed. */
export const Actionable: StoryObj<Args> = { args: { actionable: true } };

/** Icons in front instead of letters. */
export const Icons: StoryObj<Args> = { args: { items: [{ label: 'Lights', note: '3 on', icon: 'bulb', meta: '3 / 8' }, { label: 'Locks', note: 'All locked', icon: 'lock' }, { label: 'Cameras', note: 'Garden offline', icon: 'camera', danger: true }] } };

/** No rows yet. */
export const Empty: StoryObj<Args> = { args: { items: [] } };
