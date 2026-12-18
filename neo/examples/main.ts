import '@stuff-by-toby/neo-tokens/tokens.css';
import '../storybook-shared/page.css';
import '@stuff-by-toby/neo-elements';

const get = (id: string) => document.getElementById(id)!;

get('dark').addEventListener('change', (event) => {
  document.documentElement.dataset.theme = (event.target as HTMLElementTagNameMap['neo-switch']).checked ? 'dark' : 'light';
});
get('night').addEventListener('change', (event) => {
  get('night-out').textContent = (event.target as HTMLElementTagNameMap['neo-switch']).checked ? 'on' : 'off';
});
get('menu').addEventListener('neo-select', (event) => {
  get('menu-out').textContent = (event as CustomEvent).detail.value;
});
get('form').addEventListener('submit', (event) => {
  event.preventDefault();
  get('form-out').textContent = JSON.stringify(Object.fromEntries(new FormData(event.target as HTMLFormElement)));
});
