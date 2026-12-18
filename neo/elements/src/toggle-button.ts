import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { setAttr } from './aria.js';
import { buttonStyles } from './button.js';
import { NeoControl } from './control.js';
import { define } from './define.js';
import { base, focusRing } from './styles.js';

/**
 * A button that stays down until it is pressed again. Give it an aria-label when it shows only an icon,
 * and do not change its words: that it is down says the rest.
 *
 * @element neo-toggle-button
 * @slot - The label
 * @fires {Event} input - The user pressed it
 * @fires {Event} change - The user pressed it
 */
export class NeoToggleButton extends NeoControl {
  static override styles = [base, focusRing, buttonStyles, css`
    .pressed, :host(:hover) .pressed { box-shadow: var(--neo-sunk-1); color: var(--neo-accent); }
    .pressed { border-color: var(--neo-edge); }
    @media (forced-colors: active) { .pressed { forced-color-adjust: none; background: Highlight; color: HighlightText; } }
  `];

  /** Its name in form data. */
  @property({ reflect: true }) name = '';

  /** What form data holds while it is down. */
  @property() value = 'on';

  #pressed = false;

  /** Whether it is down. The attribute is the starting value. */
  @property({ type: Boolean })
  get pressed(): boolean { return this.#pressed; }
  set pressed(next: boolean) {
    const old = this.#pressed;
    this.#pressed = !!next;
    this.internals.setFormValue(this.#pressed ? this.value : null);
    this.requestUpdate('pressed', old);
  }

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
    this.addEventListener('click', () => {
      this.pressed = !this.pressed;
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  formResetCallback(): void { this.pressed = this.hasAttribute('pressed'); }
  formStateRestoreCallback(state: string | null): void { this.pressed = state !== null; }

  protected override updated(): void {
    super.updated();
    setAttr(this, 'aria-pressed', String(this.pressed));
    this.internals.setFormValue(this.#pressed ? this.value : null);
  }

  protected override render() {
    return html`<span class=${classMap({ button: true, icon: this.iconOnly, pressed: this.pressed, inactive: this.inactive })}><slot></slot></span>`;
  }
}

define('neo-toggle-button', NeoToggleButton);

declare global {
  interface HTMLElementTagNameMap { 'neo-toggle-button': NeoToggleButton }
}
