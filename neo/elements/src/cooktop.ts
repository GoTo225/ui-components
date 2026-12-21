import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { Hold, holdButton, holdStyles } from './hold.js';
import './segmented.js';
import { base, card, glass, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/** One cooking zone. */
export interface NeoCookZone {
  value: string;
  /** What it is called, for example "Front left". */
  label: string;
  /** How hot it is set, from 0 (off) to the highest level. */
  level: number;
  /** It is off but still hot. */
  hot?: boolean;
  /** Without it, the first and last zones are large and the others small. */
  size?: 'small' | 'large';
  /** Where its middle is, from 0 to 100 across and down. Without it, the usual place for four zones. */
  x?: number;
  y?: number;
}

/** Where four zones usually are, as on most hobs: large ones back left and front right. */
const SPOTS: [number, number][] = [[25, 34], [76, 28], [22, 75], [69, 68]];

/**
 * A cooktop seen from above: black glass with its zones printed on. A zone glows as it heats.
 * Tap a zone and choose its heat on the glass that comes up; it goes away once you chose.
 * Locking and unlocking take holding, so that a child cannot do either by accident.
 *
 * @element neo-cooktop
 * @fires {CustomEvent<NeoChangeDetail>} input - The user changed a zone or the lock. For a zone, the value is all zones
 * @fires {CustomEvent<NeoChangeDetail>} change - The user changed a zone or the lock. For a zone, the value is all zones
 */
export class NeoCooktop extends NeoDevice {
  static override styles = [base, card, glass, innerFocus, holdStyles, css`
    .hob {
      position: relative;
      container-type: inline-size;
      aspect-ratio: 2 / 1;
      overflow: hidden;
      border-radius: 22px;
      background:
        radial-gradient(120% 150% at 18% -10%, #3b4643 0%, #161c1b 42%, #070a09 100%);
      box-shadow: var(--neo-raised-2);
      isolation: isolate;
    }
    /* The glass: a soft sheen across, and a bevel at the edge. */
    .hob::after {
      content: '';
      position: absolute;
      inset: 0;
      z-index: 3;
      border-radius: inherit;
      background: linear-gradient(112deg, transparent 38%, rgba(255, 255, 255, .07) 47%, rgba(255, 255, 255, .02) 53%, transparent 60%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, .2), inset 0 0 0 1px rgba(255, 255, 255, .06), inset 0 -3px 10px rgba(0, 0, 0, .6);
      pointer-events: none;
    }
    .zone {
      position: absolute;
      z-index: 2;
      display: grid;
      place-items: center;
      aspect-ratio: 1;
      padding: 0;
      border: 1.5px solid rgba(255, 255, 255, .26);
      border-radius: 50%;
      background: transparent;
      color: #fff4ea;
      font-size: clamp(18px, 5cqw, 34px);
      font-weight: 800;
      cursor: pointer;
      translate: -50% -50%;
      transition: border-color var(--neo-move), outline-color var(--neo-move);
    }
    .zone::before { content: ''; position: absolute; inset: 9%; border: 1px solid rgba(255, 255, 255, .12); border-radius: 50%; }
    .zone:disabled { cursor: not-allowed; }
    .zone:focus-visible { outline: 3px solid #fff; outline-offset: 4px; }
    .zone.open { outline: 2px solid #fff; outline-offset: 5px; }
    .zone.on { border-color: rgba(255, 170, 120, .85); }
    /* The heat under the glass grows with the level. */
    .heat {
      position: absolute;
      inset: -28%;
      z-index: -1;
      border-radius: 50%;
      background: radial-gradient(circle, #ff8a3d 0%, #ff5a1f 30%, rgba(214, 48, 16, .55) 52%, transparent 70%);
      opacity: var(--l);
      filter: blur(5px);
      mix-blend-mode: screen;
      transition: opacity .5s var(--neo-ease);
      pointer-events: none;
    }
    .zone b { position: relative; line-height: 1; text-shadow: 0 0 14px #ff6a2a, 0 0 3px #ffb08a; }
    .zone .h { color: #ffb366; text-shadow: 0 0 12px rgba(255, 150, 60, .7); }
    @media (prefers-reduced-motion: no-preference) {
      .on .heat { animation: breathe 3.2s ease-in-out infinite; }
      @keyframes breathe { 50% { transform: scale(1.06); opacity: calc(var(--l) * .82); } }
    }
    .picker {
      position: absolute;
      inset: auto 10px 10px;
      z-index: 4;
      padding: 10px 12px 12px;
      animation: rise var(--neo-move) var(--neo-ease);
    }
    @media (max-width: 480px) { .hob { aspect-ratio: 3 / 2; } }
    @keyframes rise { from { opacity: 0; transform: translateY(8px) scale(.98); } }
    .picker p { margin: 0 4px 8px; font-size: 14px; font-weight: 700; }
    .foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 16px; margin-top: 18px; }
    .say { min-width: 0; }
    .say b { display: block; font-size: 17px; font-weight: 800; }
    .say span { color: var(--neo-muted); font-size: 15px; }
    @media (forced-colors: active) {
      .hob { forced-color-adjust: none; border: 1px solid CanvasText; }
    }
  `];

  /** The zones, as objects. As an attribute it is JSON. */
  @property({ type: Array }) zones: NeoCookZone[] = [];

  /** The highest heat a zone can have. */
  @property({ type: Number }) levels = 9;

  /** Locked against children: the zones cannot be changed. */
  @property({ type: Boolean, reflect: true }) locked = false;

  /** The zone whose heat is being chosen. */
  @state() private open = '';

  readonly #hold = new Hold(this, () => this.commitOnce('locked', !this.locked), () => !this.disabled);
  #byPointer = false;

  #toggle(zone: NeoCookZone): void {
    this.open = this.open === zone.value ? '' : zone.value;
    if (this.open) void this.updateComplete.then(() => this.renderRoot.querySelector('.picker neo-segmented')?.shadowRoot?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus({ preventScroll: true }));
  }

  #close(focus = true): void {
    const was = this.open;
    this.open = '';
    if (focus && was) void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(`.zone[data-value="${CSS.escape(was)}"]`)?.focus({ preventScroll: true }));
  }

  #set(event: Event): void {
    event.stopPropagation();
    if (event.type !== 'change') return;
    const level = Number((event.target as HTMLInputElement).value);
    this.commitOnce('zones', this.zones.map((zone) => (zone.value === this.open ? { ...zone, level, hot: zone.hot || level > 0 } : zone)));
  }

  /** Choosing with a finger or a mouse closes the glass. Keys may still be looking. */
  #released(): void {
    if (!this.#byPointer) return;
    this.#byPointer = false;
    setTimeout(() => this.#close(), 0);
  }

  protected override updated(): void {
    super.updated();
    if ((this.locked || this.disabled) && this.open) this.open = '';
  }

  protected override render() {
    const off = this.disabled || this.locked;
    const on = this.zones.filter((zone) => zone.level > 0).length;
    const hot = this.zones.some((zone) => zone.level <= 0 && zone.hot);
    const open = this.zones.find((zone) => zone.value === this.open);
    const levels = Array.from({ length: this.levels + 1 }, (_, i) => ({ value: String(i), label: String(i) }));
    const say = (zone: NeoCookZone) => fill(texts.zoneAt, { name: zone.label, value: zone.level > 0 ? fill(texts.level, { value: zone.level }) : zone.hot ? `${texts.off}, ${texts.hot}` : texts.off });
    return html`
      <div class="hob" @keydown=${(event: KeyboardEvent) => { if (event.key === 'Escape' && this.open) { event.stopPropagation(); this.#close(); } }}
        @click=${(event: Event) => { if (event.target === event.currentTarget) this.#close(false); }}>
        ${this.zones.map((zone, i) => {
          const [x, y] = SPOTS[i % SPOTS.length]!;
          const large = (zone.size ?? (i === 0 || i === 3 ? 'large' : 'small')) === 'large';
          const level = Math.max(0, Math.min(this.levels, zone.level));
          return html`<button type="button" class="zone ${level ? 'on' : ''} ${zone.value === this.open ? 'open' : ''}" data-value=${zone.value}
            aria-label=${say(zone)} aria-haspopup="dialog" aria-expanded=${String(zone.value === this.open)} ?disabled=${off}
            style=${styleMap({ left: `${zone.x ?? x}%`, top: `${zone.y ?? y}%`, width: large ? '23%' : '16.5%', '--l': String(level ? .35 + .65 * level / this.levels : 0) })}
            @click=${() => this.#toggle(zone)}>
            <span class="heat"></span>${level ? html`<b>${level}</b>` : zone.hot ? html`<b class="h">H</b>` : nothing}
          </button>`;
        })}
        ${open ? html`<div class="picker glass" role="dialog" aria-label=${fill(texts.zoneLevel, { name: open.label })}
          @pointerdown=${() => { this.#byPointer = true; }} @pointerup=${this.#released} @pointercancel=${() => { this.#byPointer = false; }}>
          <p>${fill(texts.zoneLevel, { name: open.label })}</p>
          <neo-segmented label=${fill(texts.zoneLevel, { name: open.label })} .options=${levels} .value=${String(open.level)} @input=${this.#set} @change=${this.#set}></neo-segmented>
        </div>` : nothing}
      </div>
      <div class="foot">
        <div class="say" aria-live="polite"><b>${this.locked ? texts.childLock : on > 1 ? fill(texts.zonesOn, { value: on }) : on ? texts.zoneOn : texts.allZonesOff}</b>${hot ? html`<span>${texts.stillHot}</span>` : nothing}</div>
        ${holdButton(this.#hold, { text: this.locked ? texts.holdToUnlock : texts.holdToLock, icon: this.locked ? 'unlock' : 'lock', disabled: this.disabled })}
      </div>`;
  }
}

define('neo-cooktop', NeoCooktop);

declare global {
  interface HTMLElementTagNameMap { 'neo-cooktop': NeoCooktop }
}
