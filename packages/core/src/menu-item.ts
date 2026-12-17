import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr, setRole } from './aria.js';
import { define } from './define.js';
import { base } from './styles.js';

/**
 * One entry of a neo-menu.
 *
 * @element neo-menu-item
 * @slot - The label
 * @slot icon - An icon in front of the label
 */
export class NeoMenuItem extends LitElement {
  static override styles = [base, css`
    :host {
      display: flex;
      flex: none;
      align-items: center;
      gap: 14px;
      min-height: 44px;
      padding: 0 14px;
      border-radius: 16px;
      outline: none;
      color: var(--neo-ink);
      font-size: 16px;
      font-weight: 600;
      line-height: 1.3;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      transition: background-color var(--neo-close), transform var(--neo-move) var(--neo-ease);
    }
    @media (hover: hover) {
      :host(:hover) { background: var(--neo-glass-hover); }
    }
    :host(:focus-visible) {
      background: var(--neo-glass-hover);
      outline: 3px solid var(--neo-accent);
      outline-offset: -3px;
    }
    :host(:active) {
      transform: scale(.975);
      transition-duration: var(--neo-press);
      box-shadow: var(--neo-sunk-1);
    }
    /* Coloured text is hard to read on glass, so only the icon turns red. */
    :host([danger]) ::slotted([slot="icon"]) { color: var(--neo-danger); }
    :host([disabled]) { opacity: .55; background: none; box-shadow: none; transform: none; cursor: not-allowed; }
  `];

  /** Tells the menu's neo-select event which entry was chosen. */
  @property() value = '';

  /** For something that cannot be undone. */
  @property({ type: Boolean, reflect: true }) danger = false;

  /** Shown, but cannot be chosen. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'menuitem');
    if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '-1');
  }

  protected override updated(): void {
    setAttr(this, 'aria-disabled', this.disabled ? 'true' : null);
  }

  protected override render() {
    return html`<slot name="icon"></slot><slot></slot>`;
  }
}

define('neo-menu-item', NeoMenuItem);

declare global {
  interface HTMLElementTagNameMap { 'neo-menu-item': NeoMenuItem }
}
