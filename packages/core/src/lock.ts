import { css, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import './icon.js';
import { base, card, innerFocus } from './styles.js';
import { texts } from './texts.js';

const HOLD = 650;

/**
 * A door lock. Locking takes a tap, unlocking takes holding, so that it does not happen by accident.
 * Set busy while the real lock turns.
 *
 * @element neo-lock
 * @fires {CustomEvent<NeoChangeDetail>} input - The user locked or unlocked it
 * @fires {CustomEvent<NeoChangeDetail>} change - The user locked or unlocked it
 */
export class NeoLock extends NeoDevice {
  static override styles = [base, card, innerFocus, css`
    .row { display: flex; align-items: center; gap: 22px; }
    button {
      position: relative;
      display: grid;
      flex: none;
      place-items: center;
      width: 112px;
      height: 112px;
      padding: 0;
      border: 1px solid transparent;
      border-radius: 50%;
      background: var(--neo-ground);
      color: var(--neo-accent);
      box-shadow: var(--neo-raised-2);
      cursor: pointer;
      touch-action: none;
      -webkit-touch-callout: none;
      transition: box-shadow var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease), color var(--neo-move);
    }
    button:active { transform: scale(.975); box-shadow: var(--neo-sunk-1); }
    .open { color: var(--neo-danger); }
    button:disabled { transform: none; border: 1px dashed var(--neo-edge); box-shadow: none; color: var(--neo-muted); cursor: not-allowed; }
    neo-icon { width: 36px; height: 36px; }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
    circle { fill: none; stroke: var(--neo-accent); stroke-width: 6; stroke-linecap: round; stroke-dasharray: 100; stroke-dashoffset: 100; opacity: 0; }
    .holding circle { opacity: 1; stroke-dashoffset: 0; transition: stroke-dashoffset ${HOLD}ms linear; }
    .busy circle { opacity: 1; stroke-dasharray: 25 75; stroke-dashoffset: 0; transform-origin: center; animation: turn 1s linear infinite; }
    @keyframes turn { to { transform: rotate(1turn); } }
    @media (prefers-reduced-motion: reduce) { .busy circle { animation-duration: 4s; } }
    .say { min-width: 0; overflow-wrap: anywhere; }
    b { display: block; font-size: 22px; font-weight: 800; letter-spacing: -.02em; line-height: 1.3; }
    .say span { color: var(--neo-muted); }
    @media (forced-colors: active) { button { border-color: ButtonText; } }
  `];

  /** Whether it is locked. */
  @property({ type: Boolean, reflect: true }) locked = false;

  /** The real lock is still turning. */
  @property({ type: Boolean, reflect: true }) busy = false;

  @state() private holding = false;
  #timer = 0;
  #keys = false;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#stop();
  }

  #start(): void {
    if (!this.locked || this.holding || this.busy || this.disabled) return;
    this.holding = true;
    this.#timer = window.setTimeout(() => {
      this.#stop();
      this.#done = true;
      this.commitOnce('locked', false);
    }, HOLD);
  }

  #stop(): void {
    clearTimeout(this.#timer);
    this.holding = false;
  }

  /** The press that unlocked it ends in a click. That one must not lock it again. */
  #done = false;

  #blur(): void {
    this.#stop();
    this.#done = false;
  }

  #click(event: MouseEvent): void {
    const { detail } = event;
    if (this.#done) { this.#done = false; return; }
    if (!this.locked) this.commitOnce('locked', true);
    // Screen readers press without pointer and keys and cannot hold. They do not press by accident either.
    else if (detail === 0 && !this.#keys) this.commitOnce('locked', false);
    this.#keys = false;
  }

  #down(event: PointerEvent): void {
    if (event.button) return;
    this.#done = false;
    this.#keys = false;
    this.#start();
  }

  #keydown(event: KeyboardEvent): void {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    // Enter clicks on keydown. With both keys, the hold decides.
    if (event.key === 'Enter' && this.locked) event.preventDefault();
    if (event.repeat) { event.preventDefault(); return; }
    this.#done = false;
    this.#keys = true;
    this.#start();
  }

  #keyup(event: KeyboardEvent): void {
    this.#stop();
    if (event.key === 'Enter') { this.#done = false; this.#keys = false; }
  }

  protected override render() {
    const title = this.busy ? texts.working : this.locked ? texts.locked : texts.unlocked;
    const name = this.locked ? texts.unlock : texts.lock;
    return html`<div class="row">
      <button type="button" class="${this.locked ? '' : 'open'} ${this.holding ? 'holding' : ''} ${this.busy ? 'busy' : ''}" aria-label=${[name, this.label].filter(Boolean).join(', ')} aria-describedby="say" ?disabled=${this.disabled || this.busy}
        @pointerdown=${this.#down} @pointerup=${this.#stop} @pointerleave=${this.#stop} @pointercancel=${this.#stop} @click=${this.#click}
        @keydown=${this.#keydown} @keyup=${this.#keyup} @blur=${this.#blur} @contextmenu=${(event: Event) => event.preventDefault()}>
        <svg aria-hidden="true" viewBox="0 0 112 112"><circle cx="56" cy="56" r="48" pathLength="100"></circle></svg>
        <neo-icon name=${this.locked ? 'lock' : 'unlock'}></neo-icon>
      </button>
      <div class="say" id="say" aria-live="polite"><b>${title}</b><span>${this.busy ? this.label : this.locked ? texts.holdToUnlock : texts.tapToLock}</span></div>
    </div>`;
  }
}

define('neo-lock', NeoLock);

declare global {
  interface HTMLElementTagNameMap { 'neo-lock': NeoLock }
}
