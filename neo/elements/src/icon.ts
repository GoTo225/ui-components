import { LitElement, css, html, nothing, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr, setLabel } from './aria.js';
import { define } from './define.js';
import { base } from './styles.js';

/** Outlines on a 24 by 24 grid. */
const paths: Record<string, string> = {
  outlet: 'M5 4h14v16H5zM10 10v4M14 10v4',
  lamp: 'M8 3h8l3 8H5zM12 11v8M8 20h8',
  bulb: 'M9 18h6M10 21h4M8.5 15C6.5 13.5 5.5 11.5 5.5 9.5a6.5 6.5 0 0 1 13 0c0 2-1 4-3 5.5z',
  strip: 'M3 9h18v6H3zM7 12h.01M12 12h.01M17 12h.01',
  spot: 'M8 3h8v5l2 4H6l2-4zM9 16l-2 4M15 16l2 4M12 16v5',
  tv: 'M3 5h18v12H3zM8 20h8',
  kettle: 'M7 8h9l2 12H5zM8 8a4 4 0 0 1 7 0M17 10c3 0 3 5 1 6',
  coffee: 'M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3',
  wind: 'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2',
  flame: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 2 4 1-2 1-5 1-8z',
  snow: 'M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9',
  drop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  speaker: 'M7 3h10v18H7zM12 7h.01M12 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  fridge: 'M6 3h12v18H6zM6 10h12M9 6v1.5M9 13v3',
  gate: 'M4 5v15M20 5v15M4 9h16M4 16h16M9.3 9v7M14.6 9v7',
  door: 'M6 21V3h12v18M3 21h18M14.5 12h.01',
  window: 'M5 3h14v18H5zM12 3v18M5 12h14',
  blind: 'M4 4h16M5 8h14M5 12h14M5 16h14M12 16v4',
  fan: 'M12 12c-1-4 0-8 3-8s3 5-3 8zM12 12c4-1 8 0 8 3s-5 3-8-3zM12 12c-3 3-7 4-8 2s3-5 8-2z',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  unlock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 6.8-1.2',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  camera: 'M4 8h4l1.5-3h5L16 8h4v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
  locate: 'M12 3v3M12 18v3M3 12h3M18 12h3M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6zM4 17h16M10 20.5h4',
  motion: 'M13 5h.01M9 21l2-6 3 2v4M11 15l1-6-4 2-1 3M12 9l3 3h3',
  smoke: 'M4 5h16v5H4zM8 14v2M12 14v5M16 14v2',
  leaf: 'M5 19C4 9 10 5 20 4c0 10-4 16-13 14M5 20c2-5 5-8 9-10',
  thermometer: 'M10 13V5a2 2 0 0 1 4 0v8a4.5 4.5 0 1 1-4 0zM12 10v6',
  battery: 'M3 8h15v8H3zM21 11v2M6 11v2M9 11v2',
  bolt: 'M13 3L6 13h5l-1 8 8-11h-6z',
  wifi: 'M3 9c5-5 13-5 18 0M6.5 13c3-3 8-3 11 0M10 16.5c1-1 3-1 4 0M12 20h.01',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  moon: 'M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  robot: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 16h10',
  warning: 'M12 4L2.5 20h19zM12 10v4M12 17h.01',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  calendar: 'M5 6h14v14H5zM5 10.5h14M9 3.5V7M15 3.5V7',
  move: 'M12 3v18M3 12h18M9.5 5.5L12 3l2.5 2.5M9.5 18.5L12 21l2.5-2.5M5.5 9.5L3 12l2.5 2.5M18.5 9.5L21 12l-2.5 2.5',
  apart: 'M9 6l-6 6 6 6M15 6l6 6-6 6',
  together: 'M4 6l6 6-6 6M20 6l-6 6 6 6',
  power: 'M12 3v9M7 6.5a8 8 0 1 0 10 0',
  back: 'M9 5l-5 5 5 5M4 10h10a5 5 0 0 1 0 10h-3',
  menu: 'M4 7h16M4 12h16M4 17h16',
  'align-left': 'M4 6h16M4 10h10M4 14h16M4 18h10',
  'align-center': 'M4 6h16M7 10h10M4 14h16M7 18h10',
  'align-right': 'M4 6h16M10 10h10M4 14h16M10 18h10',
  grid: 'M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  sound: 'M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7',
  mute: 'M4 9h4l5-4v14l-5-4H4zM17 10l4 4M21 10l-4 4',
  source: 'M11 5h9v14h-9M3 12h11M10.5 8.5L14 12l-3.5 3.5',
  upload: 'M12 16V5M7 10l5-5 5 5M5 19h14',
  clock: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 2',
  palette: 'M12 3.5a8.5 8.5 0 1 0 0 17c1.8 0 2-1.2 1.4-2.2-.8-1.4 0-2.8 1.6-2.8h2.2c2 0 3.3-1.4 3.3-3.6 0-4.7-3.8-8.4-8.5-8.4zM8 12h.01M9.5 8h.01M14.5 8h.01',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20',
  show: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  hide: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 4l16 16',
  mail: 'M3 6h18v12H3zM3.5 7l8.5 6 8.5-6',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c0-4 3.5-6 7.5-6s7.5 2 7.5 6',
  half: 'M7 7h10v10H7z',
  minus: 'M5 12h14',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  rise: 'M12 19V5M6 11l6-6 6 6',
  fall: 'M12 5v14M6 13l6 6 6-6',
  play: 'M8 5l11 7-11 7z',
  pause: 'M9 5v14M15 5v14',
  previous: 'M19 5L9 12l10 7zM5 5v14',
  next: 'M5 5l10 7-10 7zM19 5v14',
};

/** Adds icons, or replaces ours. Each is the d of one path on a 24 by 24 grid, drawn as an outline. */
export function addIcons(more: Record<string, string>): void {
  Object.assign(paths, more);
}

/** The names that can be used. */
export const iconNames = (): string[] => Object.keys(paths);

/**
 * An outline icon in the colour of the text around it.
 *
 * @element neo-icon
 */
export class NeoIcon extends LitElement {
  static override styles = [base, css`
    :host { display: inline-flex; flex: none; vertical-align: middle; width: 20px; height: 20px; }
    svg { width: 100%; height: 100%; }
  `];

  /** Which icon, for example "lamp". */
  @property() name = '';

  /** Says what it means. Without it, screen readers skip the icon. */
  @property() label = '';

  protected override updated(): void {
    setLabel(this, this.label);
    setAttr(this, 'role', this.label ? 'img' : null);
    setAttr(this, 'aria-hidden', this.label ? null : 'true');
  }

  protected override render() {
    const path = paths[this.name];
    return path ? html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>` : nothing;
  }
}

define('neo-icon', NeoIcon);

declare global {
  interface HTMLElementTagNameMap { 'neo-icon': NeoIcon }
}
