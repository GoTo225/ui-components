import '@stuff-by-toby/neo-tokens/tokens.css';
import '../storybook-shared/page.css';
import '@stuff-by-toby/neo-elements';
import type { NeoBottomBar, NeoBreadcrumb, NeoCommandDetail, NeoCommandPalette, NeoEntryDetail, NeoMenubar, NeoNavBar, NeoNavigateDetail, NeoPagination, NeoSidebar, NeoSteps, NeoSwitch, NeoTieredMenu, NeoToggleDetail } from '@stuff-by-toby/neo-elements';
import { addEntries, commands, crumbs, menubarEntries, phonePlaces, places, setupSteps, sidePlaces } from '../storybook-shared/examples';

document.getElementById('dark')!.addEventListener('change', (event) => {
  document.documentElement.dataset['theme'] = (event.target as NeoSwitch).checked ? 'dark' : 'light';
});

const last = document.getElementById('last')!;
const named = (element: Element) => element.localName.replace('neo-', '').replace('-', ' ');

(document.getElementById('nav-bar') as NeoNavBar).items = places;
(document.getElementById('sidebar') as NeoSidebar).items = sidePlaces;
(document.getElementById('bottom-bar') as NeoBottomBar).items = phonePlaces;
(document.getElementById('breadcrumb') as NeoBreadcrumb).items = crumbs;
(document.getElementById('menubar') as NeoMenubar).entries = menubarEntries;
(document.getElementById('tiered') as NeoTieredMenu).entries = addEntries;
const palette = document.getElementById('palette') as NeoCommandPalette;
palette.commands = commands;
document.getElementById('open-palette')!.addEventListener('click', () => palette.show());

document.addEventListener('neo-navigate', (event) => {
  const { value } = (event as CustomEvent<NeoNavigateDetail>).detail;
  last.textContent = `${named(event.target as Element)}: ${value}`;
});
document.addEventListener('neo-select', (event) => {
  const detail = (event as CustomEvent<NeoEntryDetail | NeoCommandDetail>).detail;
  last.textContent = `${named(event.target as Element)}: ${detail.value}`;
});
document.addEventListener('neo-toggle', (event) => {
  last.textContent = `Sidebar: ${(event as CustomEvent<NeoToggleDetail>).detail.open ? 'wide' : 'rail'}`;
});

const steps = document.getElementById('steps') as NeoSteps;
steps.items = setupSteps;
const values = setupSteps.map((step) => (typeof step === 'string' ? step : step.value));
const stepBy = (by: number) => {
  steps.value = values[Math.max(0, Math.min(values.length - 1, values.indexOf(steps.value) + by))]!;
  last.textContent = `Steps: ${steps.value}`;
};
document.getElementById('step-back')!.addEventListener('click', () => stepBy(-1));
document.getElementById('step-next')!.addEventListener('click', () => stepBy(1));
steps.addEventListener('change', () => { last.textContent = `Steps: ${steps.value}`; });

const pagination = document.getElementById('pagination') as NeoPagination;
pagination.addEventListener('change', () => { last.textContent = `Pagination: page ${pagination.page}`; });
