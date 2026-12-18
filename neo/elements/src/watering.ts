import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp, format } from './format.js';
import './icon.js';
import { base, card, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/** A part of the garden that is watered on its own. */
export interface NeoZone {
  value: string;
  label: string;
  /** How long it is watered, in minutes. */
  minutes: number;
  /** How many of these minutes are over. */
  done?: number;
}

/**
 * Waters the garden, zone by zone.
 *
 * @element neo-watering
 * @fires {CustomEvent<NeoChangeDetail>} input - The user changed something
 * @fires {CustomEvent<NeoChangeDetail>} change - The user changed something. The detail says what
 */
export class NeoWatering extends NeoDevice {
  static override styles = [base, card, innerFocus, css`
    ul { display: grid; gap: 14px; margin: 0; padding: 0; list-style: none; }
    li { display: flex; align-items: center; gap: 14px; }
    button { display: grid; flex: none; place-items: center; width: 48px; height: 48px; padding: 0; border: 1px solid transparent; border-radius: 50%; background: var(--neo-ground); box-shadow: var(--neo-raised-1); cursor: pointer; transition: box-shadow var(--neo-move) var(--neo-ease), color var(--neo-press); }
    button:active, .on button { box-shadow: var(--neo-sunk-1); color: var(--neo-accent); }
    button:disabled { border: 1px dashed var(--neo-edge); box-shadow: none; color: var(--neo-muted); cursor: not-allowed; }
    .zone { flex: 1; min-width: 0; }
    .head { display: flex; justify-content: space-between; gap: 12px; font-weight: 600; }
    .head span { min-width: 0; overflow-wrap: anywhere; }
    .head b { font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .track { height: 10px; margin-top: 6px; overflow: hidden; border-radius: 5px; box-shadow: var(--neo-sunk-1); }
    .fill { width: calc(100% * var(--at)); height: 100%; border-radius: inherit; background: var(--neo-series-3); transition: width var(--neo-open) var(--neo-ease); }
    :host([disabled]) .fill { background: var(--neo-edge); }
    .note { margin-top: 16px; color: var(--neo-muted); font-size: 15px; overflow-wrap: anywhere; }
    @media (forced-colors: active) { button { border-color: ButtonText; } .track { border: 1px solid CanvasText; } .fill { forced-color-adjust: none; background: Highlight; } }
  `];

  /** The zones. As an attribute it is JSON. */
  @property({ type: Array }) zones: NeoZone[] = [];

  /** The values of the zones being watered now. As an attribute it is JSON. */
  @property({ type: Array }) running: string[] = [];

  /** A line below, for example when it runs next. */
  @property() note = '';

  #flip(value: string): void {
    this.commitOnce('running', this.running.includes(value) ? this.running.filter((one) => one !== value) : [...this.running, value]);
  }

  protected override render() {
    return html`
      <ul>${this.zones.map((zone) => {
        const on = this.running.includes(zone.value);
        const done = zone.done ?? 0;
        const all = format(this, zone.minutes, texts.minute, 0);
        return html`<li class=${on ? 'on' : ''}>
          <button type="button" aria-label=${fill(on ? texts.stopWater : texts.water, { name: zone.label })} ?disabled=${this.disabled} @click=${() => this.#flip(zone.value)}><neo-icon name=${on ? 'pause' : 'play'}></neo-icon></button>
          <div class="zone"><div class="head"><span>${zone.label}</span><b>${on || done ? fill(texts.partOf, { part: format(this, done, '', 0), all }) : all}</b></div>
            <div class="track"><div class="fill" style=${styleMap({ '--at': String(zone.minutes > 0 ? clamp(done / zone.minutes, 0, 1) : 0) })}></div></div></div>
        </li>`;
      })}</ul>
      ${this.note ? html`<div class="note">${this.note}</div>` : nothing}`;
  }
}

define('neo-watering', NeoWatering);

declare global {
  interface HTMLElementTagNameMap { 'neo-watering': NeoWatering }
}
