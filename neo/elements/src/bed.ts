import { css, html, nothing, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import './icon.js';
import './segmented.js';
import { base, card } from './styles.js';
import './switch.js';
import { fill, texts } from './texts.js';

/** A position of an adjustable bed. */
export interface NeoBedPosition {
  value: string;
  label: string;
  /** How far the head end is raised, in degrees. */
  head?: number;
  /** How far the foot end is raised, in degrees. */
  foot?: number;
}

/** One side of a bed or blanket that warms on its own. */
export interface NeoBedSide {
  value: string;
  label: string;
  /** How warm, from 0 (off) to warmths. */
  warmth: number;
}

/**
 * An adjustable bed, a warming blanket, or both. The drawing moves into the chosen position.
 *
 * @element neo-bed
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes. For a side, the value is all sides
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoBed extends NeoDevice {
  static override styles = [base, card, css`
    .view { display: grid; place-items: center; height: 150px; border: 1px solid var(--neo-edge); border-radius: 24px; box-shadow: var(--neo-sunk-2); }
    svg { width: min(100%, 320px); overflow: visible; }
    .frame { stroke: var(--neo-muted); stroke-width: 5; stroke-linecap: round; fill: none; }
    .mat { stroke: var(--neo-accent); stroke-width: 13; stroke-linecap: round; fill: none; transition: transform .6s var(--neo-ease); }
    .warm { stroke: #e8743b; }
    neo-segmented { margin-top: 16px; }
    .sides { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-top: 16px; }
    .side { display: grid; gap: 8px; padding: 14px 16px; border-radius: 20px; box-shadow: var(--neo-raised-1); }
    .side div:first-child { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 10px; }
    .side b { font-weight: 800; font-variant-numeric: tabular-nums; }
    .side.on b::before { content: ''; display: inline-block; width: 9px; height: 9px; margin-inline-end: 7px; border-radius: 50%; background: #e8743b; vertical-align: 1px; }
    .steps { display: flex; gap: 10px; }
    neo-switch { display: flex; margin-top: 16px; }
    @media (forced-colors: active) { .mat { stroke: CanvasText; } }
  `];

  /** Where the bed can go. Leave it out for a blanket. As an attribute it is JSON. */
  @property({ type: Array }) positions: NeoBedPosition[] = [];

  /** The chosen position, one of positions. */
  @property() position = '';

  /** The sides that warm, as objects. Leave it out if it does not warm. As an attribute it is JSON. */
  @property({ type: Array }) sides: NeoBedSide[] = [];

  /** How many warmths there are. */
  @property({ type: Number }) warmths = 5;

  /** Warms the bed before bedtime. Leave it out if it cannot. */
  @property({ type: Boolean }) prewarm: boolean | undefined;

  /** When bedtime is, for example "22:30". */
  @property({ attribute: 'prewarm-time' }) prewarmTime = '';

  #warm(side: NeoBedSide, by: number): void {
    const warmth = Math.max(0, Math.min(this.warmths, side.warmth + by));
    if (warmth !== side.warmth) this.commitOnce('sides', this.sides.map((one) => (one.value === side.value ? { ...one, warmth } : one)));
  }

  protected override render() {
    const position = (event: Event) => this.take('position', event);
    const prewarm = (event: Event) => this.take('prewarm', event);
    const chosen = this.positions.find((one) => typeof one === 'object' && one.value === this.position);
    const warm = this.sides.some((side) => side.warmth > 0);
    const say = (side: NeoBedSide) => (side.warmth > 0 ? fill(texts.warm, { value: side.warmth }) : texts.off);
    return html`
      <div class="view" aria-hidden="true">
        <svg viewBox="0 0 320 120">${svg`
          <path class="frame" d="M40 104h240M58 104v10M262 104v10"></path>
          <path class="mat ${warm ? 'warm' : ''}" d="M118 88h84"></path>
          <path class="mat ${warm ? 'warm' : ''}" d="M118 88H38" style=${styleMap({ transform: `rotate(${chosen?.head ?? 0}deg)`, transformOrigin: '118px 88px' })}></path>
          <path class="mat ${warm ? 'warm' : ''}" d="M202 88h80" style=${styleMap({ transform: `rotate(${-(chosen?.foot ?? 0)}deg)`, transformOrigin: '202px 88px' })}></path>`}
        </svg>
      </div>
      ${this.positions.length > 1 ? html`<neo-segmented label=${texts.position} .options=${this.positions} .value=${this.position} ?disabled=${this.disabled} @input=${position} @change=${position}></neo-segmented>` : nothing}
      ${this.sides.length ? html`<div class="sides">${this.sides.map((side) => html`<div class="side ${side.warmth > 0 ? 'on' : ''}" role="group" aria-label=${side.label}>
        <div><span>${side.label}</span><b aria-live="polite">${say(side)}</b></div>
        <div class="steps">
          <neo-button icon-only aria-label=${`${texts.cooler}, ${side.label}`} ?disabled=${this.disabled || side.warmth <= 0} @click=${() => this.#warm(side, -1)}><neo-icon name="minus"></neo-icon></neo-button>
          <neo-button icon-only aria-label=${`${texts.warmer}, ${side.label}`} ?disabled=${this.disabled || side.warmth >= this.warmths} @click=${() => this.#warm(side, 1)}><neo-icon name="plus"></neo-icon></neo-button>
        </div>
      </div>`)}</div>` : nothing}
      ${this.prewarm === undefined ? nothing : html`<neo-switch .checked=${this.prewarm} ?disabled=${this.disabled} @input=${prewarm} @change=${prewarm}>${this.prewarmTime ? fill(texts.prewarm, { time: this.prewarmTime }) : texts.prewarmFirst}</neo-switch>`}`;
  }
}

define('neo-bed', NeoBed);

declare global {
  interface HTMLElementTagNameMap { 'neo-bed': NeoBed }
}
