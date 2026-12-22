import '@stuff-by-toby/neo-tokens/tokens.css';
import '../storybook-shared/page.css';
import '@stuff-by-toby/neo-elements';
import type { NeoScene, NeoSwitch } from '@stuff-by-toby/neo-elements';

// The version comes from the tag the site was built for; see .github/workflows/pages.yml.
const version: string = import.meta.env['VITE_NEO_VERSION'] || 'dev';
document.getElementById('version')!.textContent = version;
if (version !== 'dev') document.getElementById('built')!.textContent = `version ${version}`;

document.getElementById('dark')!.addEventListener('change', (event) => {
  document.documentElement.dataset['theme'] = (event.target as NeoSwitch).checked ? 'dark' : 'light';
});
if (matchMedia('(prefers-color-scheme: dark)').matches) (document.getElementById('dark') as NeoSwitch).checked = true;

const scenes = [...document.querySelectorAll<NeoScene>('neo-scene')];
for (const scene of scenes) scene.addEventListener('click', () => { for (const one of scenes) one.active = one === scene; });
