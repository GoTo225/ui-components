import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { define } from './define.js';
import './icon.js';
import { base, glass, innerFocus } from './styles.js';
import { texts } from './texts.js';

/**
 * A sunk area whose content scrolls, such as a long log. The edges fade where there is more to see.
 * With back-to-top, a drop of glass floats in once you have scrolled down, and takes you back up.
 * Give it a height, or it grows up to 320 pixels.
 *
 * @element neo-scroll-area
 * @slot - What scrolls
 */
export class NeoScrollArea extends LitElement {
  static override styles = [base, innerFocus, glass, css`
    :host { position: relative; display: flex; flex-direction: column; min-width: 0; max-height: 320px; border: 1px solid var(--neo-edge); border-radius: 24px; color: var(--neo-ink); box-shadow: var(--neo-sunk-1); }
    .scroller {
      flex: 1;
      min-height: 0;
      padding: 8px 20px;
      overflow: auto;
      overscroll-behavior: contain;
      border-radius: inherit;
      scrollbar-width: thin;
      scrollbar-color: var(--neo-shade) transparent;
      --top: 0px;
      --bottom: 0px;
      -webkit-mask: linear-gradient(transparent, #000 var(--top), #000 calc(100% - var(--bottom)), transparent);
      mask: linear-gradient(transparent, #000 var(--top), #000 calc(100% - var(--bottom)), transparent);
    }
    .scroller.up { --top: 28px; }
    .scroller.down { --bottom: 28px; }
    .scroller:focus-visible { outline-offset: -3px; }
    .top {
      position: absolute;
      inset-inline-end: 14px;
      bottom: 14px;
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      cursor: pointer;
      animation: float-in var(--neo-move) var(--neo-pop);
    }
    @keyframes float-in { from { opacity: 0; transform: translateY(10px) scale(.9); } }
    .top:active { transform: scale(.94); }
    @media (forced-colors: active) { .top { border: 1px solid ButtonText; } }
  `];

  /** What it holds, for screen readers, for example "Events". */
  @property() label = '';

  /** Shows a button to go back to the top once scrolled down. */
  @property({ type: Boolean, attribute: 'back-to-top' }) backToTop = false;

  @state() private up = false;
  @state() private down = false;
  @state() private far = false;
  #observer?: ResizeObserver;

  override connectedCallback(): void {
    super.connectedCallback();
    this.#observer = new ResizeObserver(() => this.#look());
    void this.updateComplete.then(() => {
      const scroller = this.renderRoot.querySelector('.scroller');
      if (scroller) this.#observer?.observe(scroller);
      this.#look();
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  #look(): void {
    const scroller = this.renderRoot.querySelector<HTMLElement>('.scroller');
    if (!scroller) return;
    const { scrollTop, scrollHeight, clientHeight } = scroller;
    this.up = scrollTop > 1;
    this.down = scrollTop + clientHeight < scrollHeight - 1;
    this.far = scrollTop > clientHeight * .6;
  }

  #top(): void {
    const scroller = this.renderRoot.querySelector<HTMLElement>('.scroller')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scroller.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    scroller.focus({ preventScroll: true });
  }

  protected override render() {
    return html`<div class="scroller ${this.up ? 'up' : ''} ${this.down ? 'down' : ''}" role="region" tabindex="0" aria-label=${this.label || nothing} @scroll=${this.#look}>
        <slot @slotchange=${() => this.#look()}></slot>
      </div>
      ${this.backToTop && this.far ? html`<button type="button" class="top glass" aria-label=${texts.backToTop} @click=${this.#top}><neo-icon name="up"></neo-icon></button>` : nothing}`;
  }
}

define('neo-scroll-area', NeoScrollArea);

declare global {
  interface HTMLElementTagNameMap { 'neo-scroll-area': NeoScrollArea }
}
