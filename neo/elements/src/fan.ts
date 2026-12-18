import { css, html, nothing, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp } from './format.js';
import './segmented.js';
import type { NeoSegmented } from './segmented.js';
import { base, card } from './styles.js';
import './switch.js';
import type { NeoSwitch } from './switch.js';
import { fill, texts } from './texts.js';

/**
 * A fan, or anything else that blows: air conditioner, air purifier, hood.
 *
 * @element neo-fan
 * @fires {CustomEvent<NeoChangeDetail>} input - The user changed something
 * @fires {CustomEvent<NeoChangeDetail>} change - The user changed something. The detail says what
 */
export class NeoFan extends NeoDevice {
  static override styles = [base, card, css`
    .top { display: flex; align-items: center; gap: 22px; margin-bottom: 18px; }
    .cage { flex: none; width: 124px; height: 124px; padding: 14px; border-radius: 50%; box-shadow: var(--neo-sunk-2); }
    svg { display: block; width: 100%; height: 100%; fill: var(--neo-edge); animation: turn var(--spin, 1s) linear infinite; }
    .still svg { animation-play-state: paused; }
    .still .hub { fill: var(--neo-edge); }
    .hub { fill: var(--neo-accent); }
    @keyframes turn { to { transform: rotate(1turn); } }
    @media (prefers-reduced-motion: reduce) { svg { animation: none; } }
    b { display: block; font-size: 22px; font-weight: 800; letter-spacing: -.02em; line-height: 1.3; }
    .note { color: var(--neo-muted); }
    neo-switch { display: flex; margin-top: 12px; }
  `];

  /** "off", a level from "1" up, or "auto". */
  @property() speed = 'off';

  /** How many levels it has. */
  @property({ type: Number }) levels = 3;

  /** Adds "Auto" to the choices. */
  @property({ type: Boolean }) automatic = false;

  /** Whether it turns from side to side. Leave it out if it cannot. */
  @property({ type: Boolean }) swing: boolean | undefined;

  /** A line below, for example the room and its temperature. */
  @property() note = '';

  protected override render() {
    const level = Number(this.speed) || 0;
    const levels = clamp(Math.round(this.levels) || 1, 1, 5);
    const options = [{ value: 'off', label: texts.off }, ...Array.from({ length: levels }, (_, i) => ({ value: String(i + 1), label: String(i + 1) })), ...(this.automatic ? [{ value: 'auto', label: texts.auto }] : [])];
    const still = this.speed === 'off' || this.disabled;
    const say = this.speed === 'off' ? texts.off : this.speed === 'auto' ? texts.auto : fill(texts.level, { value: level });
    // One turn takes from 2 seconds at the lowest level to half a second at the highest.
    const spin = level ? 2 - 1.5 * (level - 1) / Math.max(1, levels - 1) : 1.6;
    return html`
      <div class="top">
        <div class="cage ${still ? 'still' : ''}" style=${styleMap({ '--spin': `${spin}s` })}><svg aria-hidden="true" viewBox="0 0 100 100">
          ${[0, 120, 240].map((angle) => svg`<path transform=${`rotate(${angle} 50 50)`} d="M50 50C34 38 28 12 44 6s26 14 6 44z"></path>`)}
          <circle class="hub" cx="50" cy="50" r="9"></circle>
        </svg></div>
        <div aria-live="polite"><b>${say}</b>${this.note ? html`<span class="note">${this.note}</span>` : nothing}</div>
      </div>
      <neo-segmented label=${texts.speed} .options=${options} .value=${this.speed} ?disabled=${this.disabled}
        @input=${(event: Event) => event.stopPropagation()} @change=${(event: Event) => this.commitOnce('speed', (event.target as NeoSegmented).value, event)}></neo-segmented>
      ${this.swing === undefined ? nothing : html`<neo-switch .checked=${this.swing} ?disabled=${this.disabled}
        @input=${(event: Event) => event.stopPropagation()} @change=${(event: Event) => this.commitOnce('swing', (event.target as NeoSwitch).checked, event)}>${texts.swing}</neo-switch>`}`;
  }
}

define('neo-fan', NeoFan);

declare global {
  interface HTMLElementTagNameMap { 'neo-fan': NeoFan }
}
