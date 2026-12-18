import manifest from '@stuff-by-toby/neo-elements/custom-elements.json';

interface Item {
  name?: string;
  description?: string;
  default?: string;
  type?: { text: string };
}
interface Field extends Item {
  kind: string;
  attribute?: string;
  privacy?: string;
}
interface Element {
  tagName?: string;
  description?: string;
  members?: Field[];
  events?: Item[];
  slots?: Item[];
}

/** Everything Storybook shows about a component, taken from the description of the web component. */
export function describe(tag: string, eventName: (name: string) => string) {
  const element = (manifest.modules as { declarations?: Element[] }[])
    .flatMap((module) => module.declarations ?? [])
    .find((item) => item.tagName === tag);
  if (!element) throw new Error(`${tag} is not in custom-elements.json`);

  const argTypes: Record<string, object> = {};
  for (const field of element.members ?? []) {
    if (field.kind !== 'field' || !field.attribute || (field.privacy ?? 'public') !== 'public') continue;
    const type = field.type?.text ?? 'string';
    const options = type.includes("'") ? [...type.matchAll(/'([^']*)'/g)].map((match) => match[1]) : undefined;
    argTypes[field.name!] = {
      description: field.description,
      control: { type: options ? 'inline-radio' : type.startsWith('boolean') ? 'boolean' : type.startsWith('number') ? 'number' : type.endsWith('[]') ? 'object' : 'text' },
      ...(options && { options }),
      table: {
        category: 'Properties',
        type: { summary: type },
        ...(field.default && { defaultValue: { summary: field.default } }),
      },
    };
  }
  for (const event of element.events ?? []) {
    argTypes[eventName(event.name!)] = {
      description: event.description,
      control: false,
      table: { category: 'Events', type: { summary: event.type?.text ?? 'Event' } },
    };
  }
  for (const slot of element.slots ?? []) {
    argTypes[`slot:${slot.name || 'default'}`] = {
      name: slot.name || 'content',
      description: slot.description,
      control: false,
      table: { category: 'Slots', type: { summary: slot.name ? `slot="${slot.name}"` : 'children' } },
    };
  }
  argTypes['text'] = { description: 'Only here to try out other labels.', control: { type: 'text' }, table: { category: 'Story' } };

  return { argTypes, parameters: { docs: { description: { component: element.description } } } };
}

export const icons = {
  rename: 'M4 20h4L19 9l-4-4L4 16z',
  move: 'M4 12h15M13 6l6 6-6 6',
  update: 'M12 4v12M7 11l5 5 5-5M5 20h14',
  unpair: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
};

export const items = [
  { value: 'rename', label: 'Rename', icon: icons.rename, danger: false, disabled: false },
  { value: 'move', label: 'Move to room', icon: icons.move, danger: false, disabled: false },
  { value: 'update', label: 'Update', icon: icons.update, danger: false, disabled: true },
  { value: 'unpair', label: 'Unpair', icon: icons.unpair, danger: true, disabled: false },
];
