import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp, format } from './format.js';
import './icon.js';
import './slider.js';
import { base, card } from './styles.js';
import './switch.js';
import { fill, texts } from './texts.js';

/**
 * Charges a car, or any other battery, up to a limit.
 *
 * @element neo-charger
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoCharger extends NeoDevice {
  static override styles = [base, card, css`
    .head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; font-weight: 600; overflow-wrap: anywhere; }
    .head b { font-size: 30px; font-weight: 800; letter-spacing: -.03em; line-height: 1.1; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .battery { position: relative; height: 58px; margin: 14px 12px 12px 0; padding: 5px; border: 1px solid var(--neo-edge); border-radius: 18px; box-shadow: var(--neo-sunk-1); }
    .battery::after { content: ""; position: absolute; inset-inline-end: -10px; top: 18px; width: 6px; height: 20px; border-radius: 0 4px 4px 0; background: var(--neo-edge); }
    .fill { display: grid; place-items: center; width: calc(100% * var(--at)); height: 100%; overflow: hidden; border-radius: 13px; background: var(--neo-accent); color: var(--neo-on-accent); transition: width var(--neo-open) var(--neo-ease); }
    .off .fill { background: var(--neo-edge); }
    /* Too narrow for the bolt, so it stands beside. */
    .low neo-icon { position: absolute; top: 18px; inset-inline-start: calc(100% * var(--at) + 14px); color: var(--neo-accent); }
    .low.off neo-icon { color: var(--neo-edge); }
    .limit { position: absolute; top: -6px; bottom: -6px; inset-inline-start: calc(5px + (100% - 10px) * var(--limit) - 1.5px); width: 3px; border-radius: 2px; background: var(--neo-ink); }
    .fill neo-icon { animation: pulse 2.4s ease-in-out infinite; }
    @keyframes pulse { 50% { opacity: .45; } }
    @media (prefers-reduced-motion: reduce) { .fill neo-icon { animation: none; } }
    .note { font-weight: 600; overflow-wrap: anywhere; }
    neo-switch { display: flex; margin-top: 6px; }
    @media (forced-colors: active) { .fill { forced-color-adjust: none; background: Highlight; color: HighlightText; } .limit { background: CanvasText; } }
  `];

  /** How full it is, from 0 to 100. */
  @property({ type: Number }) level = 0;

  /** Where charging stops, from 0 to 100. */
  @property({ type: Number }) limit = 80;

  /** The lowest limit that can be chosen. */
  @property({ type: Number, attribute: 'min-limit' }) minLimit = 50;

  /** It is charging right now. */
  @property({ type: Boolean, reflect: true }) charging = false;

  /** Charge at night only. Leave it out if that cannot be chosen. */
  @property({ type: Boolean }) night: boolean | undefined;

  /** A line below, for example when it will be ready. */
  @property() note = '';

  protected override render() {
    const level = format(this, this.level, '%');
    const say = [fill(texts.charged, { value: level }), this.charging ? texts.charging : '', `${texts.stopAt} ${format(this, this.limit, '%')}`].filter(Boolean).join(', ');
    const limit = (event: Event) => this.take('limit', event);
    const night = (event: Event) => this.take('night', event);
    return html`
      <div class="head"><span>${this.label}</span><b>${level}</b></div>
      <div class="battery ${this.disabled ? 'off' : ''} ${this.level < 15 ? 'low' : ''}" role="img" aria-label=${say} style=${styleMap({ '--at': String(clamp(this.level, 0, 100) / 100), '--limit': String(clamp(this.limit, 0, 100) / 100) })}>
        <div class="fill">${this.charging ? html`<neo-icon name="bolt"></neo-icon>` : nothing}</div><span class="limit"></span>
      </div>
      <neo-slider label=${texts.stopAt} unit="%" .min=${this.minLimit} .value=${this.limit} ?disabled=${this.disabled} @input=${limit} @change=${limit}></neo-slider>
      ${this.note ? html`<div class="note" aria-live="polite">${this.note}</div>` : nothing}
      ${this.night === undefined ? nothing : html`<neo-switch .checked=${this.night} ?disabled=${this.disabled} @input=${night} @change=${night}>${texts.nightOnly}</neo-switch>`}`;
  }
}

define('neo-charger', NeoCharger);

declare global {
  interface HTMLElementTagNameMap { 'neo-charger': NeoCharger }
}
