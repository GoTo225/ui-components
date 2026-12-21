import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { NeoOverlay } from './overlay.js';

/**
 * A question or a task that waits for an answer before the page goes on. A drop of glass in the middle;
 * the page behind dims. Escape and a tap outside close it, unless it is persistent. Put autofocus on
 * the safe answer of a question that cannot be taken back.
 *
 * @element neo-dialog
 * @slot - What it says or asks
 * @slot actions - Its buttons, the main one first
 * @fires {CustomEvent<void>} neo-open - It opened
 * @fires {CustomEvent<void>} neo-close - It closed
 */
export class NeoDialog extends NeoOverlay {
  static override styles = [NeoOverlay.styles, css`
    dialog {
      position: fixed;
      inset: 0;
      width: min(480px, calc(100vw - 32px));
      max-height: calc(100dvh - 32px);
      margin: auto;
      padding: 26px;
      gap: 14px;
      transform: scale(.96);
    }
    @starting-style { dialog[open] { transform: scale(.96); } }
    .body { color: var(--neo-muted); }
    .foot { padding-top: 8px; }
  `];

  /** It warns about something that cannot be taken back. Screen readers say so. */
  @property({ type: Boolean }) alert = false;

  protected override render() {
    return html`<dialog class="glass" role=${this.alert ? 'alertdialog' : nothing} aria-labelledby=${this.heading ? 'heading' : nothing}
      @close=${this.onClose} @cancel=${this.onCancel} @click=${this.onClick}>
      ${this.heading ? html`<div class="head"><h2 class="heading" id="heading">${this.heading}</h2></div>` : nothing}
      <div class="body"><slot></slot></div>
      <div class="foot"><slot name="actions" @slotchange=${this.onFoot}></slot></div>
    </dialog>`;
  }
}

define('neo-dialog', NeoDialog);

declare global {
  interface HTMLElementTagNameMap { 'neo-dialog': NeoDialog }
}
