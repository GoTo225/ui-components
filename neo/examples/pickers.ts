import '@stuff-by-toby/neo-tokens/tokens.css';
import '../storybook-shared/page.css';
import '@stuff-by-toby/neo-elements';
import type { NeoSwitch } from '@stuff-by-toby/neo-elements';

document.getElementById('dark')!.addEventListener('change', (event) => {
  document.documentElement.dataset['theme'] = (event.target as NeoSwitch).checked ? 'dark' : 'light';
});

const form = document.getElementById('form') as HTMLFormElement;
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  document.getElementById('out')!.textContent = JSON.stringify(Object.fromEntries([...new Set(data.keys())].map((key) => [key, data.getAll(key).join(',')])));
});
