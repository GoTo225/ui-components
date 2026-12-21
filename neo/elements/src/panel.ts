import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { collapseStyles } from './collapse.js';
import { define } from './define.js';
import './icon.js';
import { base } from './styles.js';
import { fill, texts } from './texts.js';

/** Says whether something opened or closed. */
export interface NeoToggleDetail {
  open: boolean;
}

/**
 * A raised card with a heading, that can fold away to just its heading.
 *
 * @element neo-panel
 * @slot - What the panel holds
 * @slot actions - Buttons in the heading row, before the fold button
 * @fires {CustomEvent<NeoToggleDetail>} neo-toggle - The user folded it away or opened it
 */
export class NeoPanel extends LitElement {
  static override styles = [base, collapseStyles, css`
    :host { display: block; min-width: 0; border-radius: 28px; color: var(--neo-ink); font-size: 16px; line-height: 1.5; box-shadow: var(--neo-raised-2); }
    .head { display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 14px 14px 14px 22px; }
    .heading { flex: 1; min-width: 0; margin: 0; font-size: 18px; font-weight: 800; letter-spacing: -.01em; overflow-wrap: anywhere; }
    .inner > div { padding: 0 22px 22px; }
    ::slotted([slot=actions]) { flex: none; }
    @media (forced-colors: active) { :host { border: 1px solid CanvasText; } }
  `];

  /** The heading. */
  @property() heading = '';

  /** Which heading level it has for screen readers, from 1 to 6. */
  @property({ type: Number, attribute: 'heading-level' }) headingLevel = 3;

  /** It can fold away. */
  @property({ type: Boolean, reflect: true }) collapsible = false;

  /** It is folded away: only the heading shows. */
  @property({ type: Boolean, reflect: true }) collapsed = false;

  #toggle(): void {
    this.collapsed = !this.collapsed;
    this.dispatchEvent(new CustomEvent<NeoToggleDetail>('neo-toggle', { detail: { open: !this.collapsed }, bubbles: true, composed: true }));
  }

  protected override render() {
    const open = !this.collapsible || !this.collapsed;
    return html`<div class="head ${open ? 'open-head' : ''}">
        <div class="heading" role="heading" aria-level=${Math.min(6, Math.max(1, this.headingLevel))}>${this.heading}</div>
        <slot name="actions"></slot>
        ${this.collapsible ? html`<neo-button icon-only aria-label=${fill(open ? texts.collapse : texts.expand, { name: this.heading })} aria-expanded=${String(open)} @click=${this.#toggle}><neo-icon class="turn" name="down"></neo-icon></neo-button>` : nothing}
      </div>
      <div class="fold ${open ? 'open' : ''}"><div class="inner"><div><slot></slot></div></div></div>`;
  }
}

define('neo-panel', NeoPanel);

declare global {
  interface HTMLElementTagNameMap { 'neo-panel': NeoPanel }
}
