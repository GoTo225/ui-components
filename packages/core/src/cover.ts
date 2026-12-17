import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp, format } from './format.js';
import './icon.js';
import './slider.js';
import type { NeoSlider } from './slider.js';
import { base, card, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * Something that opens and closes: a blind, a curtain, a garage door. Drag on the picture.
 *
 * @element neo-cover
 * @slot - Your own picture of the view outside
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoCover extends NeoDevice {
  static override styles = [base, card, innerFocus, css`
    .view {
      position: relative;
      height: 210px;
      overflow: hidden;
      border: 6px solid var(--neo-ground);
      border-radius: 22px;
      box-shadow: var(--neo-raised-1), inset 0 0 0 1px var(--neo-edge);
      background: linear-gradient(#8FC3DC, #C9DDE0 45%, #F4D9B8 72%, #6FB0BC 72%, #5C9DAA);
      cursor: grab;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    .curtains { touch-action: pan-y; }
    .view[aria-disabled=true] { cursor: not-allowed; filter: grayscale(.8); }
    .view svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    ::slotted(*) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
    .sheet { position: absolute; transition: height var(--neo-open) var(--neo-ease), width var(--neo-open) var(--neo-ease); }
    .held .sheet { transition: none; }
    .blind, .door { inset: 0 0 auto; height: calc(100% * var(--at)); overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; }
    .blind { box-shadow: 0 2px 5px rgba(0, 0, 0, .3); }
    .blind i { flex: none; height: 15px; display: grid; align-items: center; }
    /* A tilted slat shows less of itself, and more of the view. */
    .blind i::before { content: ""; height: calc(100% * var(--slat)); min-height: 2px; background: linear-gradient(#E6ECEA, #AEBAB5); border-bottom: 1px solid #76857F; }
    .curtain { top: 0; bottom: 0; width: calc(8% + 43% * var(--at)); background: repeating-linear-gradient(90deg, #B7695B 0 7px, #A0584B 11px, #8A483D 16px, #B7695B 22px); box-shadow: 0 0 8px rgba(0, 0, 0, .35); }
    .left { left: 0; }
    .right { right: 0; }
    .door i { flex: none; height: 51px; background: linear-gradient(#E6ECEA, #C3CDC9); border-bottom: 2px solid #76857F; }
    .row { display: flex; align-items: center; gap: 12px; margin-top: 18px; }
    .row b { margin-inline-start: auto; font-weight: 700; text-align: end; }
    neo-slider { margin-top: 14px; }
    @media (forced-colors: active) { .view { forced-color-adjust: none; } }
  `];

  /** What it looks like. */
  @property() kind: 'blind' | 'curtain' | 'door' = 'blind';

  /** How far it is closed, from 0 to 100. */
  @property({ type: Number }) closed = 0;

  /** The angle of the slats, from 0 to 90. Only a blind has them; leave it out if yours do not turn. */
  @property({ type: Number }) tilt: number | undefined;

  @state() private held = false;
  #before = 0;

  get #text(): string {
    if (this.closed <= 0) return texts.open;
    if (this.closed >= 100) return texts.closed;
    return fill(texts.partlyClosed, { value: format(this, this.closed, '%') });
  }

  #follow(event: PointerEvent): void {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const at = this.kind === 'curtain' ? 1 - Math.abs((event.clientX - box.left) / box.width - .5) * 2 : (event.clientY - box.top) / box.height;
    this.#set(at * 100);
  }

  #set(next: number): boolean {
    const value = clamp(Math.round(next), 0, 100);
    if (value === this.closed) return false;
    this.commit('closed', value, 'input');
    return true;
  }

  #down(event: PointerEvent): void {
    if (event.button || this.disabled) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.#before = this.closed;
    this.held = true;
    this.#follow(event);
  }

  #up(): void {
    if (!this.held) return;
    this.held = false;
    if (this.closed !== this.#before) this.commit('closed', this.closed, 'change');
  }

  #cancel(): void {
    if (!this.held) return;
    this.held = false;
    this.#set(this.#before);
  }

  #go(next: number): void {
    if (this.#set(next)) this.commit('closed', this.closed, 'change');
  }

  #key(event: KeyboardEvent): void {
    const by = { ArrowDown: 5, ArrowRight: 5, ArrowUp: -5, ArrowLeft: -5, PageDown: 20, PageUp: -20, Home: -100, End: 100 }[event.key];
    if (!by || this.disabled) return;
    event.preventDefault();
    this.#go(this.closed + by);
  }

  #sheet() {
    if (this.kind === 'curtain') return html`<span class="sheet curtain left"></span><span class="sheet curtain right"></span>`;
    if (this.kind === 'door') return html`<div class="sheet door">${[1, 2, 3, 4].map(() => html`<i></i>`)}</div>`;
    return html`<div class="sheet blind">${Array.from({ length: 14 }, () => html`<i></i>`)}</div>`;
  }

  protected override render() {
    const button = (label: string, icon: string, to: number) => html`<neo-button icon-only aria-label=${label} ?disabled=${this.disabled} @click=${() => this.#go(to)}><neo-icon name=${icon}></neo-icon></neo-button>`;
    const slat = this.tilt === undefined ? 1 : Math.sin((90 - clamp(this.tilt, 0, 90)) * Math.PI / 180);
    return html`
      <div class="view ${this.held ? 'held' : ''} ${this.kind === 'curtain' ? 'curtains' : ''}" role="slider" tabindex=${this.disabled ? -1 : 0} aria-orientation="vertical" aria-label=${this.label || texts.closed} aria-disabled=${this.disabled ? 'true' : nothing}
        aria-valuemin="0" aria-valuemax="100" aria-valuenow=${this.closed} aria-valuetext=${this.#text} style=${styleMap({ '--at': String(clamp(this.closed, 0, 100) / 100), '--slat': String(slat) })}
        @pointerdown=${this.#down} @pointermove=${(event: PointerEvent) => { if (this.held) this.#follow(event); }} @pointerup=${this.#up} @pointercancel=${this.#cancel} @keydown=${this.#key}>
        <svg aria-hidden="true" viewBox="0 0 320 210" preserveAspectRatio="xMidYMid slice">
          <circle cx="160" cy="86" r="32" fill="#FFF3D0"></circle>
          <path d="M0 122L44 78l34 34 39-48 49 59 42-38 44 43 34-35 34 34v62H0z" fill="#7FA9A6"></path>
          <path d="M0 140q42-26 86-8t86 2 78-8 70 6v30H0z" fill="#4C8A72"></path>
          <path d="M0 152h320v58H0z" fill="#6FB0BC"></path>
          <path d="M140 164h40M147 174h26M136 184h48M151 194h18" stroke="#FFF3D0" stroke-width="2.5" stroke-linecap="round" opacity=".75"></path>
        </svg>
        <slot></slot>
        ${this.#sheet()}
      </div>
      <div class="row">${button(texts.openFully, 'up', 0)}${button(texts.halfway, 'half', 50)}${button(texts.closeFully, 'down', 100)}<b>${this.#text}</b></div>
      ${this.kind === 'blind' && this.tilt !== undefined ? html`<neo-slider label=${texts.slatAngle} unit="°" max="90" .value=${this.tilt} ?disabled=${this.disabled}
        @input=${(event: Event) => this.commit('tilt', (event.target as NeoSlider).value, 'input', event)}
        @change=${(event: Event) => this.commit('tilt', (event.target as NeoSlider).value, 'change', event)}></neo-slider>` : nothing}`;
  }
}

define('neo-cover', NeoCover);

declare global {
  interface HTMLElementTagNameMap { 'neo-cover': NeoCover }
}
