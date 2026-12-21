import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr, setRole } from './aria.js';
import { define } from './define.js';
import { base } from './styles.js';

/**
 * A groove in the ground between two things. Across, it can carry a word, such as "or". Upright, it
 * stands between things in a row.
 *
 * @element neo-divider
 * @slot - A word in the middle, such as "or"
 */
export class NeoDivider extends LitElement {
  static override styles = [base, css`
    :host { display: flex; align-items: center; gap: 16px; min-width: 0; margin: 16px 0; color: var(--neo-muted); font-size: 15px; }
    .line { flex: 1; height: 3px; border-radius: 2px; box-shadow: var(--neo-sunk-1); }
    .end, slot { display: none; }
    :host([has-label]) .end, :host([has-label]) slot { display: block; }
    :host([vertical]) { display: inline-flex; align-self: stretch; flex-direction: column; margin: 0 12px; vertical-align: middle; }
    :host([vertical]) .line { width: 3px; height: auto; min-height: 1.2em; }
    @media (forced-colors: active) { .line { background: CanvasText; } }
  `];

  /** Upright, between things in a row. */
  @property({ type: Boolean, reflect: true }) vertical = false;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'separator');
  }

  protected override updated(): void {
    setAttr(this, 'aria-orientation', this.vertical ? 'vertical' : null);
  }

  #slot(event: Event): void {
    const words = (event.target as HTMLSlotElement).assignedNodes().some((node) => node.textContent?.trim());
    this.toggleAttribute('has-label', words);
  }

  protected override render() {
    return html`<span class="line"></span><slot @slotchange=${this.#slot}></slot><span class="line end"></span>`;
  }
}

define('neo-divider', NeoDivider);

declare global {
  interface HTMLElementTagNameMap { 'neo-divider': NeoDivider }
}
