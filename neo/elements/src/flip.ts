/** Where each entry is now, by its data-value. */
export const rectsOf = (items: Iterable<HTMLElement>): Map<string, DOMRect> =>
  new Map([...items].map((item) => [item.dataset['value']!, item.getBoundingClientRect()]));

/** Slides entries from where they were to where they are now, so a change of order can be followed. */
export function flip(before: Map<string, DOMRect>, items: Iterable<HTMLElement>): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const item of items) {
    const was = before.get(item.dataset['value']!);
    if (!was) continue;
    const now = item.getBoundingClientRect();
    const x = was.left - now.left, y = was.top - now.top;
    if (Math.abs(x) < .5 && Math.abs(y) < .5) continue;
    item.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  }
}
