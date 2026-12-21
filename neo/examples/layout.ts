import '@stuff-by-toby/neo-tokens/tokens.css';
import '../storybook-shared/page.css';
import '@stuff-by-toby/neo-elements';
import type { NeoCarousel, NeoSplitter, NeoSwitch, NeoTabs, NeoToggleDetail } from '@stuff-by-toby/neo-elements';

document.getElementById('dark')!.addEventListener('change', (event) => {
  document.documentElement.dataset['theme'] = (event.target as NeoSwitch).checked ? 'dark' : 'light';
});

const last = document.getElementById('last')!;
document.getElementById('tabs')!.addEventListener('change', (event) => { last.textContent = `Tabs: ${(event.target as NeoTabs).value}`; });
document.getElementById('carousel')!.addEventListener('change', (event) => { last.textContent = `Carousel: slide ${(event.target as NeoCarousel).index + 1}`; });
document.addEventListener('neo-toggle', (event) => {
  const target = event.target as HTMLElement & { heading?: string; legend?: string };
  last.textContent = `${target.heading ?? target.legend}: ${(event as CustomEvent<NeoToggleDetail>).detail.open ? 'open' : 'closed'}`;
});

const splitter = document.getElementById('splitter') as NeoSplitter;
splitter.addEventListener('input', () => {
  document.getElementById('left-share')!.textContent = `${splitter.value}%`;
  document.getElementById('right-share')!.textContent = `${100 - splitter.value}%`;
});
splitter.addEventListener('change', () => { last.textContent = `Splitter: ${splitter.value}`; });

// A long log, so that there is something to scroll.
const what = ['Study reached 21°', 'Heating on', 'Window closed', 'Window opened', 'Front door locked', 'Motion in the hall', 'Washing machine done', 'Lights off'];
document.getElementById('events')!.innerHTML = Array.from({ length: 24 }, (_, i) => {
  const minutes = 7 * 60 + 2 - i * 17;
  const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  return `<li style="display: flex; justify-content: space-between; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--neo-edge)"><span>${what[i % what.length]}</span><span style="color: var(--neo-muted)">${time}</span></li>`;
}).join('');
