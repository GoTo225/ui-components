import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import './icon.js';
import { base, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * A short word about something, for example a label or a state. With removable the user can take it away.
 *
 * @element neo-chip
 * @slot - The text
 * @fires {CustomEvent<void>} neo-remove - The user wants it gone. Take it out of your list then.
 */
export class NeoChip extends LitElement {
  static override styles = [base, innerFocus, css`
    :host { display: inline-flex; align-items: center; gap: 10px; max-width: 100%; min-height: 44px; padding: 0 16px; border-radius: var(--neo-radius); box-shadow: var(--neo-raised-1); color: var(--neo-ink); font-size: 15px; font-weight: 600; line-height: 1.3; vertical-align: middle; }
    :host([removable]) { padding-inline-end: 0; gap: 0; }
    .text { min-width: 0; overflow-wrap: anywhere; }
    neo-icon { width: 18px; height: 18px; }
    :host([removable]) .icon { margin-inline-end: 10px; }
    button { display: grid; flex: none; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 14px; background: none; cursor: pointer; }
    button neo-icon { width: 16px; height: 16px; }
    button:disabled { cursor: not-allowed; }
    @media (hover: hover) { button:hover:not(:disabled) { color: var(--neo-danger); } }
    :host([disabled]) { border: 1px dashed var(--neo-edge); box-shadow: none; color: var(--neo-muted); }
    @media (forced-colors: active) { :host { border: 1px solid CanvasText; } }
  `];

  /** Which icon stands in front, for example "home". */
  @property() icon = '';

  /** Shows a button that takes it away. */
  @property({ type: Boolean, reflect: true }) removable = false;

  /** Turns the button off. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  #remove(): void { this.dispatchEvent(new CustomEvent<void>('neo-remove', { bubbles: true, composed: true })); }

  protected override render() {
    return html`${this.icon ? html`<neo-icon class="icon" name=${this.icon}></neo-icon>` : nothing}<span class="text"><slot @slotchange=${() => this.requestUpdate()}></slot></span>
      ${this.removable ? html`<button type="button" aria-label=${fill(texts.remove, { name: this.textContent!.trim() })} ?disabled=${this.disabled} @click=${this.#remove}><neo-icon name="close"></neo-icon></button>` : nothing}`;
  }
}

define('neo-chip', NeoChip);

declare global {
  interface HTMLElementTagNameMap { 'neo-chip': NeoChip }
}
