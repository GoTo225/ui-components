import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoPopover } from './popover.js';
import { texts } from './texts.js';

/**
 * Asks once more, right at the button, before something that cannot be taken back. The focus starts on
 * the safe answer.
 *
 * @element neo-confirm-popup
 * @slot trigger - The button that asks
 * @fires {CustomEvent<void>} neo-confirm - The user said yes
 * @fires {CustomEvent<void>} neo-open - It opened
 * @fires {CustomEvent<void>} neo-close - It closed
 */
export class NeoConfirmPopup extends NeoPopover {
  static override styles = [NeoPopover.styles, css`
    .question { margin: 0; font-weight: 700; overflow-wrap: anywhere; }
    .answers { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 4px; }
  `];

  /** The question. */
  @property() question = '';

  /** The words on the yes button, for example "Remove". */
  @property() confirm = '';

  /** The words on the no button, for example "Keep it". */
  @property() cancel = '';

  /** The yes button is red: it removes or deletes something. */
  @property({ type: Boolean }) danger = false;

  protected override readonly panelRole = 'alertdialog';

  protected override firstFocus(): HTMLElement {
    return this.renderRoot.querySelector<HTMLElement>('.no') ?? this.panel;
  }

  #yes(): void {
    this.hide();
    this.dispatchEvent(new CustomEvent<void>('neo-confirm', { bubbles: true, composed: true }));
  }

  protected override content() {
    return html`<p class="question" id="heading">${this.question}</p>
      <div class="answers">
        <neo-button variant=${this.danger ? 'danger' : 'primary'} @click=${this.#yes}>${this.confirm || texts.confirm}</neo-button>
        <neo-button class="no" @click=${() => this.hide()}>${this.cancel || texts.cancel}</neo-button>
      </div>`;
  }

  protected override labelled(): boolean {
    return !!this.question;
  }
}

define('neo-confirm-popup', NeoConfirmPopup);

declare global {
  interface HTMLElementTagNameMap { 'neo-confirm-popup': NeoConfirmPopup }
}
