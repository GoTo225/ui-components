import '@stuff-by-toby/neo-tokens/tokens.css';
import '../storybook-shared/page.css';
import '@stuff-by-toby/neo-elements';
import type { NeoCheckbox, NeoSwitch } from '@stuff-by-toby/neo-elements';

document.getElementById('dark')!.addEventListener('change', (event) => {
  document.documentElement.dataset['theme'] = (event.target as NeoSwitch).checked ? 'dark' : 'light';
});

// One box for all of them.
const all = document.getElementById('all') as NeoCheckbox;
const days = [...document.querySelectorAll<NeoCheckbox>('.day')];
const look = () => {
  const on = days.filter((day) => day.checked).length;
  all.checked = on === days.length;
  all.indeterminate = on > 0 && on < days.length;
};
all.addEventListener('change', () => { for (const day of days) day.checked = all.checked; });
for (const day of days) day.addEventListener('change', look);

const form = document.getElementById('form') as HTMLFormElement;
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  document.getElementById('out')!.textContent = JSON.stringify(Object.fromEntries([...new Set(data.keys())].map((key) => [key, data.getAll(key).join(',')])));
});
form.addEventListener('reset', () => setTimeout(look));
void customElements.whenDefined('neo-checkbox').then(look);
