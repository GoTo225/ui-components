import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { format } from './format.js';
import './icon.js';
import { sayStyles } from './parts.js';
import { optionOf, type NeoOption } from './segmented.js';
import { base, card, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * A robot that vacuums, mops or mows.
 *
 * @element neo-robot
 * @fires {CustomEvent<NeoChangeDetail>} input - The user changed something
 * @fires {CustomEvent<NeoChangeDetail>} change - The user changed something. The detail says what
 * @fires {CustomEvent<void>} neo-find - The user is looking for it and wants to hear it
 */
export class NeoRobot extends NeoDevice {
  static override styles = [base, card, innerFocus, sayStyles, css`
    .top { display: flex; align-items: center; gap: 18px; }
    .robot { position: relative; flex: none; width: 104px; height: 104px; border-radius: 50%; box-shadow: var(--neo-raised-2); }
    .robot::before { content: ""; position: absolute; left: calc(50% - 15px); top: 14px; width: 30px; height: 30px; border-radius: 50%; box-shadow: var(--neo-sunk-1); }
    .robot::after { content: ""; position: absolute; left: 22px; right: 22px; bottom: 26px; height: 5px; border-radius: 3px; background: var(--neo-edge); transition: background-color var(--neo-move); }
    .cleaning::after, .returning::after { background: var(--neo-accent); }
    .error::after { background: var(--neo-danger); }
    .cleaning { animation: sway 3.2s ease-in-out infinite; }
    .off { animation: none; }
    .off::after { background: var(--neo-edge); }
    @keyframes sway { 0%, 100% { transform: rotate(-9deg); } 50% { transform: rotate(9deg); } }
    @media (prefers-reduced-motion: reduce) { .cleaning { animation: none; } }
    .say .battery { display: block; font-size: 14px; }
    .rooms { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
    .rooms button { min-height: 44px; padding: 0 16px; border: 1px solid transparent; border-radius: 14px; background: var(--neo-ground); box-shadow: var(--neo-raised-1); font-size: 15px; font-weight: 600; cursor: pointer; transition: background-color var(--neo-move), color var(--neo-press), box-shadow var(--neo-move); }
    .rooms button[aria-pressed=true] { background: var(--neo-accent); color: var(--neo-on-accent); }
    .rooms button:disabled { border: 1px dashed var(--neo-edge); background: none; box-shadow: none; color: var(--neo-muted); cursor: not-allowed; }
    .rooms button[aria-pressed=true]:disabled { border-style: solid; }
    .keys { display: flex; gap: 14px; margin-top: 18px; }
    .go { flex: 1; }
    @media (forced-colors: active) { .robot, .rooms button { border: 1px solid ButtonText; } .rooms button[aria-pressed=true] { forced-color-adjust: none; background: Highlight; color: HighlightText; } }
  `];

  /** What it does now. */
  @property({ reflect: true }) state: 'docked' | 'cleaning' | 'paused' | 'returning' | 'error' = 'docked';

  /** The rooms it knows: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) rooms: NeoOption[] = [];

  /** The values of the rooms to clean. Empty means everywhere. As an attribute it is JSON. */
  @property({ type: Array }) selected: string[] = [];

  /** A line below. Without it, the chosen rooms. */
  @property() note = '';

  /** How full the battery is, from 0 to 100. */
  @property({ type: Number }) battery: number | undefined;

  #flip(value: string): void {
    this.commitOnce('selected', this.selected.includes(value) ? this.selected.filter((one) => one !== value) : [...this.selected, value]);
  }

  protected override render() {
    const rooms = this.rooms.map(optionOf);
    const busy = this.state === 'cleaning';
    const chosen = rooms.filter((room) => this.selected.includes(room.value)).map((room) => room.label).join(', ');
    const note = this.note || chosen || (rooms.length ? texts.everywhere : '');
    return html`
      <div class="top">
        <div class="robot ${this.state} ${this.disabled ? 'off' : ''}" aria-hidden="true"></div>
        <div class="say" aria-live="polite"><b>${texts[this.state]}</b><span>${note}</span>${this.battery === undefined ? nothing : html`<span class="battery">${fill(texts.battery, { value: format(this, this.battery, '%') })}</span>`}</div>
      </div>
      ${rooms.length ? html`<div class="rooms" role="group" aria-label=${texts.rooms}>${rooms.map((room) => html`<button type="button" aria-pressed=${String(this.selected.includes(room.value))} ?disabled=${this.disabled || room.disabled} @click=${() => this.#flip(room.value)}>${room.label}</button>`)}</div>` : nothing}
      <div class="keys">
        <neo-button class="go" variant="primary" ?disabled=${this.disabled} @click=${() => this.commitOnce('state', busy ? 'paused' : 'cleaning')}>${busy ? texts.pause : this.state === 'paused' ? texts.resume : texts.start}</neo-button>
        <neo-button icon-only aria-label=${texts.dock} ?disabled=${this.disabled || this.state === 'docked' || this.state === 'returning'} @click=${() => this.commitOnce('state', 'returning')}><neo-icon name="home"></neo-icon></neo-button>
        <neo-button icon-only aria-label=${texts.find} ?disabled=${this.disabled} @click=${() => this.dispatchEvent(new CustomEvent<void>('neo-find', { bubbles: true, composed: true }))}><neo-icon name="locate"></neo-icon></neo-button>
      </div>`;
  }
}

define('neo-robot', NeoRobot);

declare global {
  interface HTMLElementTagNameMap { 'neo-robot': NeoRobot }
}
