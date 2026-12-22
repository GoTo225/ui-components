import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { NeoControl } from './control.js';
import { define } from './define.js';
import { base, focusRing } from './styles.js';

export const buttonStyles = css`
  :host {
    display: inline-flex;
    vertical-align: middle;
    border-radius: var(--neo-radius);
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  .button {
    flex: 1;
    /* Where the button is narrower than its words, as a chooser on a phone, the words give way. */
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 48px;
    padding: 0 22px;
    border: 1px solid transparent;
    border-radius: inherit;
    background: var(--neo-ground);
    color: var(--neo-ink);
    font-size: 15px;
    font-weight: 700;
    line-height: 1.3;
    box-shadow: var(--neo-raised-1);
    transition:
      box-shadow var(--neo-move) var(--neo-ease),
      transform var(--neo-move) var(--neo-ease),
      background-color var(--neo-move), color var(--neo-press);
  }
  .icon { width: 48px; padding: 0; }
  .quiet { box-shadow: none; }
  .primary { background: var(--neo-accent); color: var(--neo-on-accent); }
  /* The main button of something that cannot be taken back, such as deleting. */
  .danger { background: var(--neo-danger); color: var(--neo-on-accent); }
  @media (hover: hover) {
    :host(:hover) .button { box-shadow: var(--neo-raised-2); }
    :host(:hover) .quiet { box-shadow: var(--neo-raised-1); }
  }
  :host(:active) .button {
    transform: scale(.975);
    transition-duration: var(--neo-press);
    box-shadow: var(--neo-sunk-1);
    color: var(--neo-accent);
  }
  :host(:active) .primary, :host(:active) .danger {
    color: var(--neo-on-accent);
    box-shadow: var(--neo-none), var(--neo-none), inset 3px 3px 7px rgba(0, 0, 0, .4), var(--neo-none-in);
  }
  :host .button.inactive {
    transform: none;
    background: var(--neo-ground);
    border: 1px dashed var(--neo-edge);
    box-shadow: none;
    color: var(--neo-muted);
    cursor: not-allowed;
  }
  @media (forced-colors: active) {
    .button { border: 1px solid ButtonText; }
  }
`;

/**
 * A button. Give it an aria-label when it shows only an icon.
 *
 * @element neo-button
 * @slot - The label
 */
export class NeoButton extends NeoControl {
  static override styles = [base, focusRing, buttonStyles];

  /** How much the button stands out. Danger is the main button for something that cannot be taken back. */
  @property() variant: 'default' | 'primary' | 'quiet' | 'danger' = 'default';

  /** What it does in a form. Unlike a native button it does nothing by default. */
  @property() type: 'button' | 'submit' | 'reset' = 'button';

  /** Square, for a single icon. */
  @property({ type: Boolean, attribute: 'icon-only' }) iconOnly = false;

  protected readonly controlRole = 'button';

  constructor() {
    super();
    this.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.target !== this) return;
      event.preventDefault();
      if (!event.repeat) this.click();
    });
    this.addEventListener('click', (event) => {
      // Waits for the app's listeners, which may cancel the click.
      setTimeout(() => {
        if (event.defaultPrevented) return;
        if (this.type === 'submit') this.form?.requestSubmit();
        if (this.type === 'reset') this.form?.reset();
      });
    });
  }

  protected override render() {
    const classes = {
      button: true,
      primary: this.variant === 'primary',
      quiet: this.variant === 'quiet',
      danger: this.variant === 'danger',
      icon: this.iconOnly,
      inactive: this.inactive,
    };
    return html`<span class=${classMap(classes)}><slot></slot></span>`;
  }
}

define('neo-button', NeoButton);

declare global {
  interface HTMLElementTagNameMap { 'neo-button': NeoButton }
}
