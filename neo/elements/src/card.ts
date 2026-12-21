import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { base } from './styles.js';

/**
 * A raised surface that holds anything: a heading, a line below it, your content, and actions at the end.
 * Sunk is for things that sit in the ground, such as a list to scroll.
 *
 * @element neo-card
 * @slot - What the card holds
 * @slot media - A picture across the top, edge to edge
 * @slot actions - Buttons at the end
 */
export class NeoCard extends LitElement {
  static override styles = [base, css`
    :host {
      display: block;
      min-width: 0;
      overflow: hidden;
      border-radius: 28px;
      color: var(--neo-ink);
      font-size: 16px;
      line-height: 1.5;
      box-shadow: var(--neo-raised-2);
    }
    :host([depth=low]) { box-shadow: var(--neo-raised-1); }
    :host([depth=sunk]) { border: 1px solid var(--neo-edge); box-shadow: var(--neo-sunk-1); }
    ::slotted([slot=media]) { display: block; width: 100%; max-height: 220px; object-fit: cover; }
    .body { padding: 22px; }
    :host([compact]) .body { padding: 16px; }
    .heading { margin: 0; font-size: 18px; font-weight: 800; letter-spacing: -.01em; line-height: 1.35; overflow-wrap: anywhere; }
    .note { margin: 2px 0 0; color: var(--neo-muted); overflow-wrap: anywhere; }
    .heading + slot, .note + slot { display: block; margin-top: 14px; }
    .actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 12px; padding: 0 22px 22px; }
    :host([compact]) .actions { padding: 0 16px 16px; }
    .actions:not(.has) { display: none; }
    @media (forced-colors: active) { :host { border: 1px solid CanvasText; } }
  `];

  /** The heading at the top. */
  @property() heading = '';

  /** Which heading level it has for screen readers, from 1 to 6. */
  @property({ type: Number, attribute: 'heading-level' }) headingLevel = 3;

  /** A quieter line below the heading. */
  @property() note = '';

  /** How it sits: raised high, raised low, or sunk into the ground. */
  @property({ reflect: true }) depth: 'high' | 'low' | 'sunk' = 'high';

  /** Less room inside, for small cards in a grid. */
  @property({ type: Boolean, reflect: true }) compact = false;

  #actions = false;

  protected override render() {
    return html`<slot name="media"></slot>
      <div class="body">
        ${this.heading ? html`<div class="heading" role="heading" aria-level=${Math.min(6, Math.max(1, this.headingLevel))}>${this.heading}</div>` : nothing}
        ${this.note ? html`<p class="note">${this.note}</p>` : nothing}
        <slot></slot>
      </div>
      <div class="actions ${this.#actions ? 'has' : ''}"><slot name="actions" @slotchange=${(event: Event) => { this.#actions = (event.target as HTMLSlotElement).assignedElements().length > 0; this.requestUpdate(); }}></slot></div>`;
  }
}

define('neo-card', NeoCard);

declare global {
  interface HTMLElementTagNameMap { 'neo-card': NeoCard }
}
