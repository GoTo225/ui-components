import '@stuff-by-toby/neo-tokens/tokens.css';
import '../storybook-shared/page.css';
import '@stuff-by-toby/neo-elements';
import type { NeoSwitch } from '@stuff-by-toby/neo-elements';
import { devices, house, plans, roomNames, saves } from '../storybook-shared/examples';

document.getElementById('dark')!.addEventListener('change', (event) => {
  document.documentElement.dataset['theme'] = (event.target as NeoSwitch).checked ? 'dark' : 'light';
});

document.querySelectorAll('neo-combobox').forEach((one, i) => { one.options = i ? ['On the shelf', 'Behind the sofa', 'In the hall'] : devices; });
document.querySelector('neo-multi-select')!.options = roomNames;
document.querySelector('neo-tree-select')!.options = house;
document.querySelector('neo-cascade-select')!.options = house;
document.querySelector('neo-listbox')!.options = plans;
document.querySelectorAll('neo-split-button').forEach((one) => { one.options = saves; });

const out = document.getElementById('out')!;
const chips = document.getElementById('chips')!;
for (const [name, icon] of [['Upstairs', 'home'], ['Offline', 'wifi'], ['Low battery', '']] as const) {
  const chip = Object.assign(document.createElement('neo-chip'), { icon, removable: true, textContent: name });
  chip.addEventListener('neo-remove', () => chip.remove());
  chips.append(chip);
}

document.getElementById('split')!.addEventListener('neo-select', (event) => { out.textContent = `chose ${(event as CustomEvent<{ value: string }>).detail.value}`; });

const form = document.getElementById('form') as HTMLFormElement;
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  out.textContent = JSON.stringify(Object.fromEntries([...new Set(data.keys())].map((key) => [key, data.getAll(key).map((one) => (one instanceof File ? one.name : one)).join(',')])));
});
