import { css, html, nothing, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp, format } from './format.js';
import './icon.js';
import './switch.js';
import { base, card } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * A water filter or softener: how much of the filter is left, and the salt of a softener.
 *
 * @element neo-water-filter
 * @fires {CustomEvent<NeoChangeDetail>} input - The user switched regenerating at night
 * @fires {CustomEvent<NeoChangeDetail>} change - The user switched regenerating at night
 * @fires {CustomEvent<void>} neo-action - The user pressed the button, for example to order a filter
 */
export class NeoWaterFilter extends NeoDevice {
  static override styles = [base, card, css`
    .head { display: flex; align-items: center; gap: 20px; }
    .ring { position: relative; display: grid; flex: none; place-items: center; width: 96px; height: 96px; border-radius: 50%; box-shadow: var(--neo-raised-1); }
    .ring svg { position: absolute; inset: 6px; transform: rotate(-90deg); }
    .ring circle { fill: none; stroke-width: 9; }
    .ring .track { stroke: var(--neo-shade); opacity: .55; }
    .ring .left { stroke: var(--neo-accent); stroke-linecap: round; transition: stroke-dasharray var(--neo-move) var(--neo-ease); }
    .low .ring .left { stroke: var(--neo-danger); }
    .ring b { font-size: 20px; font-weight: 800; font-variant-numeric: tabular-nums; }
    .say { min-width: 0; overflow-wrap: anywhere; }
    .say strong { display: block; font-size: 17px; }
    .say span { display: block; color: var(--neo-muted); }
    .say small { display: block; font-size: 15px; }
    .salt { margin-top: 18px; }
    .salt div:first-child { display: flex; justify-content: space-between; gap: 12px; font-weight: 600; }
    .salt div:first-child b { font-variant-numeric: tabular-nums; }
    .bar { height: 10px; margin-top: 6px; overflow: hidden; border: 1px solid var(--neo-edge); border-radius: 5px; box-shadow: var(--neo-sunk-1); }
    .bar i { display: block; height: 100%; width: calc(100% * var(--at)); background: var(--neo-accent); transition: width var(--neo-move) var(--neo-ease); }
    .salt.low .bar i { background: var(--neo-danger); }
    .warn { display: flex; align-items: center; gap: 8px; margin-top: 10px; color: var(--neo-danger); font-weight: 600; }
    .warn neo-icon { flex: none; width: 20px; height: 20px; }
    neo-switch { display: flex; margin-top: 16px; }
    .go { display: flex; margin-top: 16px; }
    @media (forced-colors: active) { .bar i { forced-color-adjust: none; background: Highlight; } }
  `];

  /** What it is, for example "Drinking water filter". */
  @property() heading = '';

  /** How much of the filter is left, from 0 to 100. Leave it out for a softener without one. */
  @property({ type: Number }) life: number | undefined;

  /** A line below, for example "Lasts about 4 more months". */
  @property() note = '';

  /** How the water is, for example "Water quality: good, 38 ppm". */
  @property() quality = '';

  /** How full the salt of a softener is, from 0 to 100. Leave it out if it has none. */
  @property({ type: Number }) salt: number | undefined;

  /** Below this, the filter or the salt counts as low and shows red. */
  @property({ type: Number }) low = 20;

  /** What to do about low salt, for example "Add 10 kg this week". */
  @property({ attribute: 'salt-note' }) saltNote = '';

  /** Regenerates at night. Leave it out if it cannot be switched. */
  @property({ type: Boolean }) regenerate: boolean | undefined;

  /** The words on the button, for example "Order a filter". Without them, there is no button. */
  @property() action = '';

  protected override render() {
    const regenerate = (event: Event) => this.take('regenerate', event);
    const life = this.life === undefined ? undefined : clamp(this.life, 0, 100);
    const salt = this.salt === undefined ? undefined : clamp(this.salt, 0, 100);
    const saltLow = salt !== undefined && salt < this.low;
    return html`
      <div class="head ${life !== undefined && life < this.low ? 'low' : ''}">
        ${life === undefined ? nothing : html`<div class="ring" role="img" aria-label=${fill(texts.filterLeft, { value: format(this, life, '%') })}>
          <svg aria-hidden="true" viewBox="0 0 84 84">${svg`<circle class="track" cx="42" cy="42" r="37"></circle><circle class="left" cx="42" cy="42" r="37" pathLength="100" stroke-dasharray="${life} 100"></circle>`}</svg>
          <b aria-hidden="true">${format(this, life, '%')}</b></div>`}
        <div class="say"><strong>${this.heading || this.label}</strong>${this.note ? html`<span>${this.note}</span>` : nothing}${this.quality ? html`<small>${this.quality}</small>` : nothing}</div>
      </div>
      ${salt === undefined ? nothing : html`<div class="salt ${saltLow ? 'low' : ''}">
        <div><span id="salt">${texts.salt}</span><b>${format(this, salt, '%')}</b></div>
        <div class="bar" role="meter" aria-labelledby="salt" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${salt} style=${styleMap({ '--at': String(salt / 100) })}><i></i></div>
        ${saltLow ? html`<div class="warn" role="status"><neo-icon name="warning"></neo-icon><span>${[texts.saltLow, this.saltNote].filter(Boolean).join(': ')}</span></div>` : nothing}
      </div>`}
      ${this.regenerate === undefined ? nothing : html`<neo-switch .checked=${this.regenerate} ?disabled=${this.disabled} @input=${regenerate} @change=${regenerate}>${texts.regenerate}</neo-switch>`}
      ${this.action ? html`<neo-button class="go" ?disabled=${this.disabled} @click=${() => this.dispatchEvent(new CustomEvent<void>('neo-action', { bubbles: true, composed: true }))}>${this.action}</neo-button>` : nothing}`;
  }
}

define('neo-water-filter', NeoWaterFilter);

declare global {
  interface HTMLElementTagNameMap { 'neo-water-filter': NeoWaterFilter }
}
