import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import './icon.js';
import { NeoOverlay } from './overlay.js';
import { texts } from './texts.js';

/**
 * A pane of glass that slides in from the side, for settings or details, while the page waits behind it.
 * Pull it back towards its edge to close it.
 *
 * @element neo-drawer
 * @slot - What it holds
 * @slot footer - Buttons at the bottom, such as Save
 * @fires {CustomEvent<void>} neo-open - It opened
 * @fires {CustomEvent<void>} neo-close - It closed
 */
export class NeoDrawer extends NeoOverlay {
  static override styles = [NeoOverlay.styles, css`
    dialog {
      position: fixed;
      inset-block: 0;
      inset-inline: auto 0;
      width: min(400px, calc(100vw - 40px));
      height: 100dvh;
      border-radius: var(--neo-radius-float) 0 0 var(--neo-radius-float);
      transform: translateX(100%);
    }
    :host([side=start]) dialog { inset-inline: 0 auto; border-radius: 0 var(--neo-radius-float) var(--neo-radius-float) 0; transform: translateX(-100%); }
    :host(:dir(rtl)) dialog { transform: translateX(-100%); border-radius: 0 var(--neo-radius-float) var(--neo-radius-float) 0; }
    :host([side=start]:dir(rtl)) dialog { transform: translateX(100%); border-radius: var(--neo-radius-float) 0 0 var(--neo-radius-float); }
    @starting-style {
      dialog[open] { transform: translateX(100%); }
      :host([side=start]) dialog[open], :host(:dir(rtl)) dialog[open] { transform: translateX(-100%); }
      :host([side=start]:dir(rtl)) dialog[open] { transform: translateX(100%); }
    }
    dialog[open] { transform: none; }
    .head { padding: 20px 20px 8px 24px; touch-action: none; cursor: grab; }
    .body { padding: 8px 24px 20px; }
    .foot { padding: 12px 24px calc(20px + env(safe-area-inset-bottom)); }
    .foot ::slotted(*) { flex: 1; }
  `];

  /** Which side it comes from. */
  @property({ reflect: true }) side: 'start' | 'end' = 'end';

  protected override willUpdate(changes: PropertyValues<this>): void {
    if (changes.has('side')) this.pullTo = this.side;
  }

  protected override render() {
    return html`<dialog class="glass" aria-labelledby=${this.heading ? 'heading' : nothing} @close=${this.onClose} @cancel=${this.onCancel} @click=${this.onClick}>
      <div class="head" @pointerdown=${this.pullStart} @pointermove=${this.pullMove} @pointerup=${() => this.pullEnd()} @pointercancel=${() => this.pullEnd(true)}>
        <h2 class="heading" id="heading">${this.heading}</h2>
        <neo-button icon-only aria-label=${texts.close} @click=${() => this.close()}><neo-icon name="close"></neo-icon></neo-button>
      </div>
      <div class="body"><slot></slot></div>
      <div class="foot"><slot name="footer" @slotchange=${this.onFoot}></slot></div>
    </dialog>`;
  }
}

define('neo-drawer', NeoDrawer);

declare global {
  interface HTMLElementTagNameMap { 'neo-drawer': NeoDrawer }
}
