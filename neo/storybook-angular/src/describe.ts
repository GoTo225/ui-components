import { describe } from '../../storybook-shared/describe';

/** Angular names: neo-select becomes neoSelect. */
export const describeAngular = (tag: string) =>
  describe(tag, (name) => name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase()));

/** One binding per argument, so the controls reach the component. */
export function bind(args: object): string {
  return Object.entries(args)
    .filter(([name]) => name !== 'text')
    .map(([name, value]) => (typeof value === 'function' ? `(${name})="${name}($event)"` : `[${name}]="${name}"`))
    .join(' ');
}

export const icon = (path: string, slot = '') =>
  `<svg ${slot && `slot="${slot}"`} aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
