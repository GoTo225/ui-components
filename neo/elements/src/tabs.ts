import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import './icon.js';
import { optionOf, type NeoOption } from './list.js';
import { NeoSegmented } from './segmented.js';

/**
 * Views of the same thing, one shown at a time. The tabs look and feel like neo-segmented: hold the
 * chosen tab and it turns into a drop of glass that follows the finger; letting go shows that view.
 * Each view is a child with a data-tab attribute that holds the value of its tab.
 *
 * @element neo-tabs
 * @slot - The views, each with a data-tab attribute
 * @fires {Event} input - The user chose another view
 * @fires {Event} change - The user chose another view
 */
export class NeoTabs extends LitElement {
  static override styles = [NeoSegmented.styles, css`
    :host { display: block; }
    .views { display: block; margin-top: 18px; }
    ::slotted([hidden]) { display: none !important; }
  `];

  /** The tabs: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) tabs: NeoOption[] = [];

  /** The value of the view shown. */
  @property() value = '';

  /** What the views are of, for screen readers. */
  @property() label = '';

  /** Where the drop is while it is held. Nothing is chosen yet. */
  @state() private held: number | null = null;
  #justHeld = false;

  #pick(value: string, focus = false): void {
    if (value !== this.value) {
      this.value = value;
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (focus) void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('[aria-selected=true]')?.focus());
  }

  #at(event: PointerEvent): number {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const part = (event.clientX - box.left) / box.width;
    const rtl = getComputedStyle(this).direction === 'rtl';
    return Math.max(0, Math.min(this.tabs.length - 1, Math.floor((rtl ? 1 - part : part) * this.tabs.length)));
  }

  #down(event: PointerEvent): void {
    if (event.button || !this.tabs.length) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.held = this.#at(event);
  }

  #drop(keep: boolean): void {
    const at = this.held;
    if (at === null) return;
    this.held = null;
    if (!keep) return;
    this.#justHeld = true;
    setTimeout(() => { this.#justHeld = false; }, 50);
    this.#pick(optionOf(this.tabs[at]!).value, this.shadowRoot!.activeElement !== null);
  }

  #key(event: KeyboardEvent): void {
    const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const values = this.tabs.map((one) => optionOf(one).value);
    const at = values.indexOf(this.value);
    const by = { ArrowRight: rtl, ArrowLeft: -rtl }[event.key];
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? values.length - 1 : by === undefined ? -1 : (at + by + values.length) % values.length;
    if (next < 0) return;
    event.preventDefault();
    this.#pick(values[next]!, true);
  }

  protected override updated(): void {
    const options = this.tabs.map(optionOf);
    for (const view of this.children) {
      if (!(view instanceof HTMLElement) || view.slot) continue;
      const value = view.getAttribute('data-tab') ?? '';
      view.hidden = value !== this.value;
      view.setAttribute('role', 'tabpanel');
      view.setAttribute('aria-label', options.find((one) => one.value === value)?.label ?? value);
      if (!view.hasAttribute('tabindex')) view.setAttribute('tabindex', '0');
    }
  }

  protected override render() {
    const options = this.tabs.map(optionOf);
    const at = options.findIndex((one) => one.value === this.value);
    const now = this.held ?? at;
    return html`<div><div class="track ${this.held === null ? '' : 'held'}" role="tablist" aria-label=${this.label || nothing}
      style=${styleMap({ '--count': String(Math.max(1, options.length)), '--at': String(Math.max(0, now)) })} @keydown=${this.#key}
      @pointerdown=${this.#down} @pointermove=${(event: PointerEvent) => { if (this.held !== null) this.held = this.#at(event); }} @pointerup=${() => this.#drop(true)} @pointercancel=${() => this.#drop(false)}>
      <span class="thumb" style=${styleMap({ opacity: now < 0 ? '0' : '1' })}></span>
      ${options.map((option, i) => html`<button type="button" role="tab" class=${i === now ? 'now' : ''} aria-selected=${String(i === at)} tabindex=${i === (at < 0 ? 0 : at) ? 0 : -1}
        ?disabled=${option.disabled} @click=${(event: MouseEvent) => { if (!(event.detail && this.#justHeld)) this.#pick(option.value); }}>
        ${option.icon ? html`<neo-icon name=${option.icon}></neo-icon>` : nothing}<span>${option.label}</span></button>`)}
    </div></div>
    <div class="views"><slot @slotchange=${() => this.updated()}></slot></div>`;
  }
}

define('neo-tabs', NeoTabs);

declare global {
  interface HTMLElementTagNameMap { 'neo-tabs': NeoTabs }
}
