import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr, setLabel, setRole } from './aria.js';
import './button.js';
import { define } from './define.js';
import './icon.js';
import { base, card } from './styles.js';
import { texts } from './texts.js';

/**
 * A card on a dashboard. It also shows what to show while there is no data.
 *
 * @element neo-widget
 * @slot - The content
 * @slot actions - Buttons in the top corner
 * @fires {CustomEvent<void>} neo-retry - The user wants to load it again
 */
export class NeoWidget extends LitElement {
  static override styles = [base, card, css`
    :host { display: flex; flex-direction: column; gap: 12px; }
    .head { display: flex; align-items: flex-start; gap: 12px; }
    .names { flex: 1; min-width: 0; line-height: 1.4; overflow-wrap: anywhere; }
    .heading { font-size: 17px; font-weight: 700; letter-spacing: -.01em; }
    .note { color: var(--neo-muted); font-size: 14px; }
    .body { flex: 1; min-width: 0; }
    .stale { --neo-ink: var(--neo-muted); color: var(--neo-ink); filter: grayscale(1); }
    .bars { display: grid; gap: 12px; padding: 6px 0; }
    .bars span { height: 14px; border-radius: 7px; background: var(--neo-shade); animation: wait 1.4s ease-in-out infinite alternate; }
    .bars :nth-child(1) { width: 70%; }
    .bars :nth-child(3) { width: 45%; }
    @keyframes wait { from { opacity: .75; } to { opacity: .35; } }
    @media (prefers-reduced-motion: reduce) { .bars span { animation: none; } }
    .message { margin: 0; color: var(--neo-muted); }
    .failed { display: flex; align-items: flex-start; gap: 8px; margin: 0 0 12px; color: var(--neo-danger); }
    .failed neo-icon { margin-top: 2px; }
    .age { margin: 8px 0 0; font-size: 15px; }
  `];

  /** The title. */
  @property() heading = '';

  /** A line under the title, for example the unit or the time span. */
  @property() note = '';

  /** Where the title sits in the outline of the page. */
  @property({ type: Number }) level = 3;

  /** What to show instead of the content. "stale" keeps the content and marks it as old. */
  @property({ reflect: true }) state: 'ready' | 'loading' | 'empty' | 'error' | 'stale' = 'ready';

  /** The words for this state, for example "Last reading 2 hours ago". */
  @property() message = '';

  /** Without its own raised card, for use inside another one. */
  @property({ type: Boolean, reflect: true }) flat = false;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
  }

  protected override updated(): void {
    setLabel(this, this.heading);
    setAttr(this, 'aria-busy', this.state === 'loading' ? 'true' : null);
  }

  #retry(): void {
    this.dispatchEvent(new CustomEvent<void>('neo-retry', { bubbles: true, composed: true }));
  }

  #body() {
    switch (this.state) {
      case 'loading': return html`<div class="bars" role="img" aria-label=${this.message || texts.loading}><span></span><span></span><span></span></div>`;
      case 'empty': return html`<p class="message">${this.message || texts.empty}</p>`;
      case 'error': return html`<p class="failed" role="alert"><neo-icon name="warning"></neo-icon><span>${this.message || texts.failed}</span></p>
        <neo-button @click=${this.#retry}>${texts.retry}</neo-button>`;
      case 'stale': return html`<div class="stale"><slot></slot></div>${this.message ? html`<p class="age">${this.message}</p>` : nothing}`;
      default: return html`<slot></slot>`;
    }
  }

  protected override render() {
    return html`
      <div class="head">
        <div class="names">
          ${this.heading ? html`<div class="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : nothing}
          ${this.note ? html`<div class="note">${this.note}</div>` : nothing}
        </div>
        <slot name="actions"></slot>
      </div>
      <div class="body">${this.#body()}</div>`;
  }
}

define('neo-widget', NeoWidget);

declare global {
  interface HTMLElementTagNameMap { 'neo-widget': NeoWidget }
}
