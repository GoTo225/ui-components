import { css, html, nothing } from 'lit';
import { define } from './define.js';
import { NeoOverlay } from './overlay.js';

/**
 * A pane of glass that rises from the bottom of the screen, as on a phone: actions for something, or a
 * short task. Pull it down by its top to close it.
 *
 * @element neo-sheet
 * @slot - What it holds
 * @slot footer - Buttons at the bottom, such as Done
 * @fires {CustomEvent<void>} neo-open - It opened
 * @fires {CustomEvent<void>} neo-close - It closed
 */
export class NeoSheet extends NeoOverlay {
  static override styles = [NeoOverlay.styles, css`
    dialog {
      position: fixed;
      inset: auto 0 0;
      width: min(640px, 100vw);
      max-height: min(85dvh, 760px);
      margin: 0 auto;
      border-radius: var(--neo-radius-float) var(--neo-radius-float) 0 0;
      transform: translateY(100%);
    }
    @starting-style { dialog[open] { transform: translateY(100%); } }
    dialog[open] { transform: none; }
    .grab { display: grid; justify-items: center; padding: 10px 24px 4px; touch-action: none; cursor: grab; }
    .grab::before { content: ''; width: 44px; height: 5px; margin-bottom: 8px; border-radius: 3px; background: var(--neo-muted); opacity: .6; }
    .heading { width: 100%; font-size: 18px; }
    .body { padding: 4px 20px 12px; }
    .foot { padding: 8px 20px calc(18px + env(safe-area-inset-bottom)); }
    .foot ::slotted(*) { flex: 1; }
  `];

  constructor() {
    super();
    this.pullTo = 'down';
  }

  protected override render() {
    return html`<dialog class="glass" aria-labelledby=${this.heading ? 'heading' : nothing} @close=${this.onClose} @cancel=${this.onCancel} @click=${this.onClick}>
      <div class="grab" @pointerdown=${this.pullStart} @pointermove=${this.pullMove} @pointerup=${() => this.pullEnd()} @pointercancel=${() => this.pullEnd(true)}>
        ${this.heading ? html`<h2 class="heading" id="heading">${this.heading}</h2>` : nothing}
      </div>
      <div class="body"><slot></slot></div>
      <div class="foot"><slot name="footer" @slotchange=${this.onFoot}></slot></div>
    </dialog>`;
  }
}

define('neo-sheet', NeoSheet);

declare global {
  interface HTMLElementTagNameMap { 'neo-sheet': NeoSheet }
}
