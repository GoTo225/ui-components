import { css, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setAttr, setLabel } from './aria.js';
import { NeoControl } from './control.js';
import { define } from './define.js';
import { clamp, format } from './format.js';
import './icon.js';
import { base, focusRing } from './styles.js';
import { texts } from './texts.js';

/**
 * Light with one finger: tap to switch, drag up or down to dim.
 *
 * @element neo-dimmer
 * @fires {Event} input - The value changes, also while dragging
 * @fires {Event} change - The user is done
 */
export class NeoDimmer extends NeoControl {
  static override styles = [base, focusRing, css`
    :host {
      display: block;
      min-width: 0;
      border-radius: 24px;
      color: var(--neo-ink);
      font-size: 15px;
      line-height: 1.35;
      text-align: center;
      cursor: ns-resize;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }
    .well {
      position: relative;
      height: var(--neo-dimmer-height, 168px);
      margin-bottom: 10px;
      overflow: hidden;
      border: 1px solid var(--neo-edge);
      border-radius: 24px;
      box-shadow: var(--neo-sunk-1);
    }
    .fill {
      position: absolute;
      inset: auto 0 0;
      height: calc(100% * var(--at));
      border-top: 3px solid var(--neo-edge);
      background: color-mix(in srgb, var(--neo-lamp) calc(60% + 40% * var(--at)), var(--neo-ground));
      transition: height var(--neo-move) var(--neo-ease);
    }
    .held .fill { transition: none; }
    .none .fill { border: 0; }
    neo-icon { position: absolute; left: calc(50% - 10px); bottom: 14px; transition: color var(--neo-move); }
    .lit neo-icon { color: #1D2926; }
    b { display: block; font-weight: 700; overflow-wrap: anywhere; }
    .say { color: var(--neo-muted); }
    :host([aria-disabled=true]) { cursor: not-allowed; color: var(--neo-muted); }
    :host([aria-disabled=true]) .well { border-style: dashed; box-shadow: none; }
    :host([aria-disabled=true]) .fill { background: var(--neo-shade); }
    @media (forced-colors: active) { .fill { forced-color-adjust: none; background: Highlight; } }
  `];

  /** Its name in form data. */
  @property({ reflect: true }) name = '';

  /** What it is called. */
  @property() label = '';

  /** The name of an icon, see neo-icon. */
  @property() icon = 'bulb';

  #value = 0;
  #last = 80;
  /** How bright, from 0 to 100. At 0 it is off. */
  @property({ type: Number })
  get value(): number { return this.#value; }
  set value(next: number) {
    const old = this.#value;
    this.#value = clamp(Math.round(Number(next) || 0), 0, 100);
    // Switching it on again brings back what it was.
    if (this.#value) this.#last = this.#value;
    this.internals.setFormValue(String(this.#value));
    this.requestUpdate('value', old);
  }

  protected readonly controlRole = 'slider';

  @state() private held = false;
  #from = { y: 0, value: 0, last: 80, moved: false };

  constructor() {
    super();
    this.internals.setFormValue('0');
    this.addEventListener('pointerdown', (event) => {
      if (event.button || this.inactive) return;
      this.setPointerCapture(event.pointerId);
      this.#from = { y: event.clientY, value: this.value, last: this.#last, moved: false };
      this.held = true;
    });
    this.addEventListener('pointermove', (event) => {
      if (!this.held) return;
      const by = this.#from.y - event.clientY;
      if (Math.abs(by) > 4) this.#from.moved = true;
      if (this.#from.moved) this.#set(this.#from.value + by / this.renderRoot.querySelector<HTMLElement>('.well')!.offsetHeight * 100);
    });
    this.addEventListener('pointerup', () => {
      if (!this.held) return;
      this.held = false;
      // Dragging down to off must not be remembered as 1 %.
      if (!this.value && this.#from.moved) this.#last = this.#from.value || this.#from.last;
      if (!this.#from.moved) this.#flip();
      else if (this.value !== this.#from.value) this.#say('change');
    });
    this.addEventListener('pointercancel', () => {
      if (!this.held) return;
      this.held = false;
      this.#set(this.#from.value);
    });
    // Screen readers press without a pointer. Real taps are handled above.
    this.addEventListener('click', (event) => { if (event.detail === 0) this.#flip(); });
    this.addEventListener('keydown', (event) => {
      if (this.inactive) return;
      if (event.key === 'Enter') { event.preventDefault(); if (!event.repeat) this.#flip(); return; }
      const by = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5, PageUp: 20, PageDown: -20, Home: -100, End: 100 }[event.key];
      if (!by) return;
      event.preventDefault();
      if (this.#set(this.value + by)) this.#say('change');
    });
  }

  #flip(): void {
    if (this.#set(this.value ? 0 : this.#last)) this.#say('change');
  }

  #set(next: number): boolean {
    const old = this.value;
    this.value = next;
    if (this.value === old) return false;
    this.#say('input');
    return true;
  }

  #say(type: 'input' | 'change'): void {
    this.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
  }

  get #text(): string { return this.value ? format(this, this.value, '%') : texts.off; }

  formResetCallback(): void { this.value = Number(this.getAttribute('value') ?? 0); }
  formStateRestoreCallback(state: string | null): void { this.value = Number(state ?? 0); }

  protected override updated(): void {
    super.updated();
    setLabel(this, this.label);
    setAttr(this, 'aria-orientation', 'vertical');
    setAttr(this, 'aria-valuemin', '0');
    setAttr(this, 'aria-valuemax', '100');
    setAttr(this, 'aria-valuenow', String(this.value));
    setAttr(this, 'aria-valuetext', this.#text);
  }

  protected override render() {
    return html`<div class="well ${this.held ? 'held' : ''} ${this.value ? '' : 'none'} ${this.value > 18 && !this.inactive ? 'lit' : ''}" style=${styleMap({ '--at': String(this.value / 100) })}>
        <div class="fill"></div><neo-icon name=${this.icon}></neo-icon></div>
      <b>${this.label}</b><span class="say">${this.#text}</span>`;
  }
}

define('neo-dimmer', NeoDimmer);

declare global {
  interface HTMLElementTagNameMap { 'neo-dimmer': NeoDimmer }
}
