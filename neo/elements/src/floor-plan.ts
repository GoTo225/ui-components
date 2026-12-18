import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import './icon.js';
import { base, hiddenText, innerFocus } from './styles.js';
import { texts } from './texts.js';

/** A room on the plan. Place and size are percentages of the whole plan. */
export interface NeoRoom {
  value: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** A line below the name, for example "21.5°". */
  note?: string;
  /** Names of icons for what is in there, see neo-icon. */
  icons?: string[];
  /** Something is wrong in there. */
  alert?: boolean;
}

/**
 * The rooms of a home, lit where the light is on. Tap a room to switch its light.
 *
 * @element neo-floor-plan
 * @fires {CustomEvent<NeoChangeDetail>} input - The user changed something
 * @fires {CustomEvent<NeoChangeDetail>} change - The user changed something. The detail says what
 */
export class NeoFloorPlan extends NeoDevice {
  static override styles = [base, innerFocus, hiddenText, css`
    :host { display: block; min-width: 0; padding: 12px; border-radius: 28px; color: var(--neo-ink); font-size: 14px; line-height: 1.4; box-shadow: var(--neo-sunk-2); }
    :host([flat]) { padding: 0; box-shadow: none; }
    .plan { position: relative; height: var(--neo-plan-height, clamp(340px, 34vw, 430px)); }
    button {
      position: absolute;
      left: calc(var(--x) * 1% + 4px);
      top: calc(var(--y) * 1% + 4px);
      width: calc(var(--w) * 1% - 8px);
      height: calc(var(--h) * 1% - 8px);
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      padding: 12px;
      overflow: hidden;
      border: 1px solid transparent;
      border-radius: 18px;
      background: var(--neo-ground);
      box-shadow: var(--neo-raised-1);
      font-weight: 500;
      text-align: start;
      overflow-wrap: anywhere;
      cursor: pointer;
      transition: background-color var(--neo-move), box-shadow var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease);
    }
    button:active { transform: scale(.985); transition-duration: var(--neo-press); box-shadow: var(--neo-sunk-1); }
    button:focus-visible { outline-offset: 0; z-index: 1; }
    .lit { background: color-mix(in srgb, var(--neo-lamp) 78%, #FFFFFF 8%); color: #1D2926; }
    button:disabled { transform: none; border: 1px dashed var(--neo-edge); box-shadow: none; background: none; color: var(--neo-muted); cursor: not-allowed; }
    b { font-size: 16px; font-weight: 700; line-height: 1.3; }
    .icons { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 6px; }
    .dim { opacity: .55; }
    .bad { color: var(--neo-danger); }
    .lit .bad { color: #8A1F0A; }
    @media (forced-colors: active) { button { border-color: ButtonText; } .lit { forced-color-adjust: none; background: Highlight; color: HighlightText; } }
  `];

  /** The rooms. As an attribute it is JSON. */
  @property({ type: Array }) rooms: NeoRoom[] = [];

  /** The values of the rooms whose light is on. As an attribute it is JSON. */
  @property({ type: Array }) lit: string[] = [];

  #flip(value: string): void {
    this.commitOnce('lit', this.lit.includes(value) ? this.lit.filter((one) => one !== value) : [...this.lit, value]);
  }

  protected override render() {
    return html`<div class="plan">${this.rooms.map((room) => {
      const lit = this.lit.includes(room.value);
      return html`<button type="button" class=${lit ? 'lit' : ''} aria-pressed=${String(lit)} ?disabled=${this.disabled} @click=${() => this.#flip(room.value)}
        style=${styleMap({ '--x': String(room.x), '--y': String(room.y), '--w': String(room.width), '--h': String(room.height) })}>
        <b>${room.label}</b> ${room.note ? html`<span>${room.note}</span>` : nothing}
        <span class="icons"><neo-icon name="bulb" class=${lit ? '' : 'dim'}></neo-icon>${room.icons?.map((name) => html`<neo-icon name=${name}></neo-icon>`)}${room.alert ? html`<neo-icon name="warning" class="bad"></neo-icon><span class="sr">${texts.alert}</span>` : nothing}</span>
      </button>`;
    })}</div>`;
  }
}

define('neo-floor-plan', NeoFloorPlan);

declare global {
  interface HTMLElementTagNameMap { 'neo-floor-plan': NeoFloorPlan }
}
