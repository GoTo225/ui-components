import { LitElement, css, html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define } from './define.js';
import { floating, place } from './float.js';
import { base, glass, innerFocus } from './styles.js';

/**
 * A drop of glass that opens from a button, with anything in it: a few settings, a short explanation.
 * The page stays usable; a tap outside or Escape closes it, and focus goes back to the button.
 *
 * @element neo-popover
 * @slot trigger - The button that opens it
 * @slot - What it holds
 * @fires {CustomEvent<void>} neo-open - It opened
 * @fires {CustomEvent<void>} neo-close - It closed
 */
export class NeoPopover extends LitElement {
  static override styles: CSSResultGroup = [base, glass, innerFocus, floating, css`
    :host { display: inline-flex; }
    .panel { gap: 10px; min-width: 220px; max-width: min(360px, calc(100vw - 16px)); padding: 18px 20px; color: var(--neo-ink); font-size: 16px; line-height: 1.5; }
    .heading { margin: 0; font-size: 17px; font-weight: 800; }
  `];

  /** Whether it is open. */
  @property({ type: Boolean, reflect: true }) open = false;

  /** A heading at the top, also its name for screen readers. */
  @property() heading = '';

  /** Which side of the button it lines up with. */
  @property() align: 'start' | 'end' = 'start';

  @query('.panel') protected panel!: HTMLElement;

  protected trigger: HTMLElement | null = null;
  protected readonly panelRole: string = 'dialog';
  #wasOpen = false;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#watch(false);
  }

  protected override updated(changes: PropertyValues<this>): void {
    if (!changes.has('open')) return;
    const shown = this.panel.matches(':popover-open');
    if (this.open && !shown) {
      this.panel.showPopover();
      this.#place();
      this.#watch(true);
      this.firstFocus().focus({ preventScroll: true });
      this.dispatchEvent(new CustomEvent<void>('neo-open', { bubbles: true, composed: true }));
    }
    if (!this.open && shown) this.panel.hidePopover();
    this.trigger?.setAttribute('aria-expanded', String(this.open));
  }

  /** Whether something inside names it. */
  protected labelled(): boolean {
    return !!this.heading;
  }

  /** Where the focus goes when it opens. */
  protected firstFocus(): HTMLElement {
    return this.panel;
  }

  /** Closes it, and gives the focus back to the button. */
  hide(): void {
    if (this.panel.matches(':popover-open')) this.panel.hidePopover();
    this.trigger?.focus({ preventScroll: true });
  }

  // Also when the browser closes it: Escape, or a press outside.
  #toggle(event: ToggleEvent): void {
    if (event.newState !== 'closed') return;
    this.#watch(false);
    const inside = this.panel.matches(':focus-within') || this.matches(':focus-within');
    this.open = false;
    if (inside) this.trigger?.focus({ preventScroll: true });
    this.dispatchEvent(new CustomEvent<void>('neo-close', { bubbles: true, composed: true }));
  }

  #place = (): void => {
    if (!place(this.panel, this.trigger ?? this, this.align)) this.open = false;
  };

  #scroll = (event: Event): void => {
    if (!event.composedPath().includes(this.panel)) this.#place();
  };

  #watch(on: boolean): void {
    const change = on ? 'addEventListener' : 'removeEventListener';
    window[change]('resize', this.#place);
    window[change]('scroll', this.#scroll, true);
  }

  #slot(event: Event): void {
    this.trigger = ((event.target as HTMLSlotElement).assignedElements()[0] as HTMLElement | undefined) ?? null;
    this.trigger?.setAttribute('aria-haspopup', 'dialog');
    this.trigger?.setAttribute('aria-expanded', String(this.open));
  }

  protected content() {
    return html`${this.heading ? html`<h2 class="heading" id="heading">${this.heading}</h2>` : nothing}<slot></slot>`;
  }

  protected override render() {
    return html`<slot name="trigger" @slotchange=${this.#slot} @pointerdown=${() => { this.#wasOpen = this.open; }}
        @click=${() => { this.open = !(this.open || this.#wasOpen); this.#wasOpen = false; }}></slot>
      <div class="panel glass" popover="auto" role=${this.panelRole} tabindex="-1" aria-labelledby=${this.labelled() ? 'heading' : nothing}
        @beforetoggle=${this.#toggle} @keydown=${(event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); this.hide(); } }}>${this.content()}</div>`;
  }
}

define('neo-popover', NeoPopover);

declare global {
  interface HTMLElementTagNameMap { 'neo-popover': NeoPopover }
}
