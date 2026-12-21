import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { collapseStyles } from './collapse.js';
import { define } from './define.js';
import './icon.js';
import type { NeoToggleDetail } from './panel.js';
import { base, innerFocus } from './styles.js';

/**
 * One question and its answer in a neo-accordion. Tap the heading to open it.
 *
 * @element neo-accordion-item
 * @slot - The answer
 * @fires {CustomEvent<NeoToggleDetail>} neo-toggle - The user opened or closed it
 */
export class NeoAccordionItem extends LitElement {
  static override styles = [base, innerFocus, collapseStyles, css`
    :host { display: block; min-width: 0; border-radius: 22px; color: var(--neo-ink); line-height: 1.5; box-shadow: var(--neo-raised-1); transition: box-shadow var(--neo-move) var(--neo-ease); }
    :host([open]) { box-shadow: var(--neo-raised-2); }
    .heading { margin: 0; }
    button {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      min-height: 56px;
      padding: 12px 20px;
      border: 0;
      border-radius: inherit;
      background: none;
      font-size: 16px;
      font-weight: 700;
      text-align: start;
      cursor: pointer;
    }
    button span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    neo-icon { flex: none; }
    button:disabled { color: var(--neo-muted); cursor: not-allowed; }
    .inner > div { padding: 0 20px 18px; color: var(--neo-muted); }
    @media (forced-colors: active) { :host { border: 1px solid CanvasText; } }
  `];

  /** The question, or what opens. */
  @property() heading = '';

  /** Which heading level it has for screen readers, from 1 to 6. */
  @property({ type: Number, attribute: 'heading-level' }) headingLevel = 3;

  /** It is open. */
  @property({ type: Boolean, reflect: true }) open = false;

  /** It cannot be opened or closed. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  #toggle(): void {
    this.open = !this.open;
    this.dispatchEvent(new CustomEvent<NeoToggleDetail>('neo-toggle', { detail: { open: this.open }, bubbles: true, composed: true }));
  }

  protected override render() {
    return html`<div class="heading ${this.open ? 'open-head' : ''}" role="heading" aria-level=${Math.min(6, Math.max(1, this.headingLevel))}>
        <button type="button" aria-expanded=${String(this.open)} aria-controls="answer" ?disabled=${this.disabled} @click=${this.#toggle}><span>${this.heading}</span><neo-icon class="turn" name="down"></neo-icon></button>
      </div>
      <div class="fold ${this.open ? 'open' : ''}" id="answer" role="region" aria-label=${this.heading}><div class="inner"><div><slot></slot></div></div></div>`;
  }
}

/**
 * Questions and answers, or any headings that open what is below them. Usually one is open at a time.
 *
 * @element neo-accordion
 * @slot - The neo-accordion-item elements
 */
export class NeoAccordion extends LitElement {
  static override styles = css`
    :host { display: grid; gap: 14px; min-width: 0; }
  `;

  /** More than one can be open at the same time. */
  @property({ type: Boolean, reflect: true }) multiple = false;

  constructor() {
    super();
    this.addEventListener('neo-toggle', (event) => {
      const item = event.target;
      if (this.multiple || !(item instanceof NeoAccordionItem) || !item.open) return;
      for (const other of this.querySelectorAll(':scope > neo-accordion-item')) if (other !== item) (other as NeoAccordionItem).open = false;
    });
  }

  protected override render() {
    return html`<slot></slot>`;
  }
}

define('neo-accordion-item', NeoAccordionItem);
define('neo-accordion', NeoAccordion);

declare global {
  interface HTMLElementTagNameMap { 'neo-accordion-item': NeoAccordionItem; 'neo-accordion': NeoAccordion }
}
