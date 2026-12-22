import '@stuff-by-toby/neo-tokens/tokens.css';
import '../storybook-shared/page.css';
import '@stuff-by-toby/neo-elements';
import type { NeoCover, NeoDispenser, NeoLock, NeoNetwork, NeoOption, NeoRemoteDetail, NeoRule, NeoScene, NeoSwitch } from '@stuff-by-toby/neo-elements';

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
  // Zones and sides come as all of them; say how each one is set.
  const value = Array.isArray(detail?.value) && detail.value.some((one) => typeof one === 'object')
    ? detail.value.map((one: { label: string; level?: number; warmth?: number }) => `${one.label} ${one.level ?? one.warmth}`).join(', ')
    : detail?.value;
  document.getElementById('last')!.textContent = `${name}: ${detail ? `${detail.property} = ${value}` : own.on ?? own.value}`;
});

const scenes = [...document.querySelectorAll<NeoScene>('neo-scene')];
for (const scene of scenes) scene.addEventListener('click', () => { for (const one of scenes) one.active = one === scene; });

// The real lock takes a moment.
document.querySelector<NeoLock>('neo-lock')!.addEventListener('change', (event) => {
  const lock = event.currentTarget as NeoLock;
  lock.busy = true;
  setTimeout(() => { lock.busy = false; }, 800);
});

const last = document.getElementById('last')!;
document.querySelector<NeoDispenser>('neo-dispenser')!.addEventListener('neo-dispense', (event) => {
  const feeder = event.currentTarget as NeoDispenser;
  feeder.busy = true;
  setTimeout(() => {
    feeder.busy = false;
    feeder.note = `Fed just now, ${feeder.amount * 12} g.`;
  }, 800);
});
document.querySelector<NeoNetwork>('neo-network')!.addEventListener('neo-restart', (event) => {
  const network = event.currentTarget as NeoNetwork;
  network.busy = true;
  setTimeout(() => { network.busy = false; }, 800);
});
document.addEventListener('neo-press', (event) => { last.textContent = `Living room TV: ${(event as CustomEvent<NeoRemoteDetail>).detail.value}`; });
document.addEventListener('neo-find', () => { last.textContent = 'Robot vacuum: beep'; });
document.addEventListener('neo-snapshot', () => { last.textContent = 'Front door: picture saved'; });

// The sentence belongs to the app: only it knows how its words fit together.
document.querySelector<NeoRule>('neo-rule')!.addEventListener('change', (event) => {
  const rule = event.currentTarget as NeoRule;
  const say = (options: NeoOption[], value: string) => {
    const found = options.find((one) => typeof one !== 'string' && one.value === value);
    return typeof found === 'object' ? found.label[0]!.toLowerCase() + found.label.slice(1) : value;
  };
  rule.note = `When ${say(rule.triggers, rule.trigger)}${rule.condition === 'always' ? '' : ` and ${say(rule.conditions, rule.condition)}`}: ${say(rule.actions, rule.action)}.`;
});

document.addEventListener('neo-test', () => { last.textContent = 'Smoke alarms: testing'; });
document.addEventListener('neo-hush', () => { last.textContent = 'Smoke alarms: hushed'; });
document.addEventListener('neo-release', () => { last.textContent = 'Multicooker: letting the steam out'; });
document.addEventListener('neo-action', () => { last.textContent = 'Water filter: ordered'; });

// A closet or drawer reports how far it has closed while the button is held. Here the page plays the device.
for (const cover of document.querySelectorAll<NeoCover>('neo-cover[kind=closet], neo-cover[kind=drawer]')) {
  let timer = 0;
  cover.addEventListener('change', () => {
    clearInterval(timer);
    if (!cover.closing) return;
    timer = window.setInterval(() => {
      cover.closed = Math.min(100, cover.closed + 4);
      if (cover.closed >= 100) { cover.closing = false; clearInterval(timer); }
    }, 80);
  });
}
