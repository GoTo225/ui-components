import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { setLabel, setRole } from './aria.js';
import { collapseStyles } from './collapse.js';
import { define } from './define.js';
import './icon.js';
import type { NeoToggleDetail } from './panel.js';
import { base, innerFocus } from './styles.js';

/**
 * A few controls that belong together, framed by a line with their name in it. It can fold away.
 *
 * @element neo-fieldset
 * @slot - The controls
 * @fires {CustomEvent<NeoToggleDetail>} neo-toggle - The user folded it away or opened it
 */
export class NeoFieldset extends LitElement {
  static override styles = [base, innerFocus, collapseStyles, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); line-height: 1.5; }
    .frame { position: relative; padding: 22px 20px 16px; border: 1px solid var(--neo-edge); border-radius: 22px; }
    .legend { position: absolute; top: 0; inset-inline-start: 18px; display: flex; translate: 0 -50%; padding: 0 8px; background: var(--neo-ground); font-weight: 700; }
    .legend button { display: flex; align-items: center; gap: 8px; min-height: 44px; margin: -12px 0; padding: 0 4px; border: 0; background: none; font-weight: 700; cursor: pointer; }
    .legend neo-icon { width: 18px; height: 18px; }
    .closed .frame { padding-block: 14px 0; }
    .fold > .inner > div { display: grid; gap: 10px; }
  `];

  /** The name in the line. */
  @property() legend = '';

  /** It can fold away. */
  @property({ type: Boolean, reflect: true }) collapsible = false;

  /** It is folded away: only the name shows. */
  @property({ type: Boolean, reflect: true }) collapsed = false;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
  }

  protected override updated(): void {
    setLabel(this, this.legend);
  }

  #toggle(): void {
    this.collapsed = !this.collapsed;
    this.dispatchEvent(new CustomEvent<NeoToggleDetail>('neo-toggle', { detail: { open: !this.collapsed }, bubbles: true, composed: true }));
  }

  protected override render() {
    const open = !this.collapsible || !this.collapsed;
    return html`<div class="${open ? '' : 'closed'}"><div class="frame">
      <div class="legend ${open ? 'open-head' : ''}">${this.collapsible
        ? html`<button type="button" aria-expanded=${String(open)} @click=${this.#toggle}><neo-icon class="turn" name="down"></neo-icon>${this.legend}</button>`
        : html`<span aria-hidden="true">${this.legend}</span>`}</div>
      <div class="fold ${open ? 'open' : ''}"><div class="inner"><div><slot></slot></div></div></div>
    </div></div>`;
  }
}

define('neo-fieldset', NeoFieldset);

declare global {
  interface HTMLElementTagNameMap { 'neo-fieldset': NeoFieldset }
}
