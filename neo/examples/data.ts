import '@stuff-by-toby/neo-tokens/tokens.css';
import '../storybook-shared/page.css';
import '@stuff-by-toby/neo-elements';
import type { NeoExpandDetail, NeoList, NeoListDetail, NeoOrderList, NeoPickList, NeoSortDetail, NeoSwitch, NeoTable, NeoTimeline, NeoTree } from '@stuff-by-toby/neo-elements';
import { deviceColumns, deviceDay, deviceRows, heatingDay, homeScreen, houseDevices, roomList, warmUp } from '../storybook-shared/examples';

document.getElementById('dark')!.addEventListener('change', (event) => {
  document.documentElement.dataset['theme'] = (event.target as NeoSwitch).checked ? 'dark' : 'light';
});

const last = document.getElementById('last')!;
const say = (text: string) => { last.textContent = text; };
const labelOf = (option: string | { label: string }) => (typeof option === 'string' ? option : option.label);

const table = document.getElementById('table') as NeoTable;
table.columns = deviceColumns;
table.rows = deviceRows;
table.addEventListener('neo-sort', (event) => {
  const { key, direction } = (event as CustomEvent<NeoSortDetail>).detail;
  say(`Table: by ${key}, ${direction}`);
});
table.addEventListener('change', () => say(`Table: ${table.selected.length} selected`));

const tree = document.getElementById('tree') as NeoTree;
tree.items = houseDevices;
tree.addEventListener('change', () => say(`Tree: ${tree.value}`));
tree.addEventListener('neo-expand', (event) => {
  const { value, open } = (event as CustomEvent<NeoExpandDetail>).detail;
  say(`Tree: ${value} ${open ? 'opened' : 'closed'}`);
});

const list = document.getElementById('list') as NeoList;
list.items = roomList;
list.addEventListener('neo-select', (event) => say(`List: ${(event as CustomEvent<NeoListDetail>).detail.value}`));

(document.getElementById('timeline') as NeoTimeline).items = heatingDay;
(document.getElementById('devices') as NeoTimeline).items = deviceDay;

const order = document.getElementById('order') as NeoOrderList;
order.items = warmUp;
order.addEventListener('change', () => say(`Order: ${order.items.map(labelOf).join(', ')}`));

const pick = document.getElementById('pick') as NeoPickList;
pick.options = homeScreen;
pick.value = ['lights', 'heating'];
pick.addEventListener('change', () => say(`Pick list: ${pick.value.join(', ')}`));
