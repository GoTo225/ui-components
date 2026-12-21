import { LitElement, css, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import { clamp } from './format.js';
import { base, innerFocus } from './styles.js';
import { texts } from './texts.js';

/**
 * Two areas side by side, or one above the other, with a handle between them to drag.
 *
 * @element neo-splitter
 * @slot start - The first area
 * @slot end - The second area
 * @fires {Event} input - The handle moves
 * @fires {Event} change - The user let go of the handle, or moved it with a key
 */
export class NeoSplitter extends LitElement {
  static override styles = [base, innerFocus, css`
    :host { display: block; min-width: 0; height: 260px; color: var(--neo-ink); }
    .box { display: flex; height: 100%; padding: 8px; border: 1px solid var(--neo-edge); border-radius: 26px; box-shadow: var(--neo-sunk-1); }
    :host([vertical]) .box { flex-direction: column; }
    .area { min-width: 0; min-height: 0; overflow: auto; padding: 16px 18px; border-radius: 20px; box-shadow: var(--neo-raised-1); }
    .start { flex: 0 0 calc(var(--at) * 1% - 13px); }
    .end { flex: 1 1 0; }
    .handle { position: relative; display: grid; flex: none; place-items: center; width: 26px; cursor: col-resize; touch-action: none; border-radius: 13px; }
    :host([vertical]) .handle { width: auto; height: 26px; cursor: row-resize; }
    /* The handle is easy to hit with a finger, wider than it looks. */
    .handle::before { content: ''; position: absolute; inset: 0 -9px; }
    :host([vertical]) .handle::before { inset: -9px 0; }
    .grip { width: 8px; height: 52px; border: 1px solid var(--neo-edge); border-radius: 4px; background: var(--neo-ground); box-shadow: var(--neo-raised-1); transition: transform var(--neo-move) var(--neo-pop), background-color var(--neo-press); }
    :host([vertical]) .grip { width: 52px; height: 8px; }
    .held .grip { transform: scale(1.15, 1.25); background: var(--neo-accent); }
    :host([vertical]) .held .grip { transform: scale(1.25, 1.15); }
    @media (forced-colors: active) { .grip { forced-color-adjust: none; background: ButtonText; } }
  `];

  /** Where the handle is, in percent of the whole: how much the first area gets. */
  @property({ type: Number }) value = 50;

  /** The least either area gets, in percent. */
  @property({ type: Number }) min = 15;

  /** One above the other, instead of side by side. */
  @property({ type: Boolean, reflect: true }) vertical = false;

  /** What the handle is called, for screen readers. */
  @property() label = '';

  @state() private held = false;
  #before = 0;

  #set(next: number): boolean {
    const value = Math.round(clamp(next, this.min, 100 - this.min));
    if (value === this.value) return false;
    this.value = value;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    return true;
  }

  #follow(event: PointerEvent): void {
    const box = this.renderRoot.querySelector('.box')!.getBoundingClientRect();
    const rtl = getComputedStyle(this).direction === 'rtl';
    const part = this.vertical ? (event.clientY - box.top) / box.height : (event.clientX - box.left) / box.width;
    this.#set((rtl && !this.vertical ? 1 - part : part) * 100);
  }

  #down(event: PointerEvent): void {
    if (event.button) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.#before = this.value;
    this.held = true;
  }

  #up(keep: boolean): void {
    if (!this.held) return;
    this.held = false;
    if (!keep) this.#set(this.#before);
    else if (this.value !== this.#before) this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #key(event: KeyboardEvent): void {
    const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const by = { ArrowRight: rtl * 5, ArrowLeft: -rtl * 5, ArrowDown: 5, ArrowUp: -5, Home: -100, End: 100 }[event.key];
    if (!by) return;
    event.preventDefault();
    if (this.#set(this.value + by)) this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  protected override render() {
    const value = clamp(this.value, this.min, 100 - this.min);
    return html`<div class="box" style=${styleMap({ '--at': String(value) })}>
      <div class="area start"><slot name="start"></slot></div>
      <div class="handle ${this.held ? 'held' : ''}" role="separator" tabindex="0" aria-label=${this.label || texts.resize} aria-orientation=${this.vertical ? 'horizontal' : 'vertical'}
        aria-valuemin=${this.min} aria-valuemax=${100 - this.min} aria-valuenow=${value}
        @pointerdown=${this.#down} @pointermove=${(event: PointerEvent) => { if (this.held) this.#follow(event); }} @pointerup=${() => this.#up(true)} @pointercancel=${() => this.#up(false)} @keydown=${this.#key}>
        <span class="grip"></span>
      </div>
      <div class="area end"><slot name="end"></slot></div>
    </div>`;
  }
}

define('neo-splitter', NeoSplitter);

declare global {
  interface HTMLElementTagNameMap { 'neo-splitter': NeoSplitter }
}
