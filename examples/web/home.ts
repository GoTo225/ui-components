import 'neo-tokens/tokens.css';
import '../../storybook/shared/page.css';
import 'neo-core';
import type { NeoLock, NeoScene, NeoSwitch } from 'neo-core';

document.getElementById('dark')!.addEventListener('change', (event) => {
  document.documentElement.dataset['theme'] = (event.target as NeoSwitch).checked ? 'dark' : 'light';
});

// What a real app would send to its hub.
document.addEventListener('change', (event) => {
  const { target } = event;
  if (!(target instanceof HTMLElement) || target.id === 'dark') return;
  const name = (target as HTMLElement & { label?: string }).label ?? '';
  const detail = event instanceof CustomEvent ? event.detail as { property: string; value: unknown } : undefined;
  const own = target as HTMLElement & { on?: boolean; value?: unknown };
  document.getElementById('last')!.textContent = `${name}: ${detail ? `${detail.property} = ${detail.value}` : own.on ?? own.value}`;
});

const scenes = [...document.querySelectorAll<NeoScene>('neo-scene')];
for (const scene of scenes) scene.addEventListener('click', () => { for (const one of scenes) one.active = one === scene; });

// The real lock takes a moment.
document.querySelector<NeoLock>('neo-lock')!.addEventListener('change', (event) => {
  const lock = event.currentTarget as NeoLock;
  lock.busy = true;
  setTimeout(() => { lock.busy = false; }, 800);
});
