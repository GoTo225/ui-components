import { LitElement, css, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { define } from './define.js';
import './icon.js';
import { base, glass, innerFocus } from './styles.js';
import { texts } from './texts.js';

/**
 * A round button of glass in the corner of the screen that takes a long page back to its top.
 * It shows only once the page has scrolled down a good way. For a box that scrolls, neo-scroll-area has one of its own.
 *
 * @element neo-scroll-top
 */
export class NeoScrollTop extends LitElement {
  static override styles = [base, glass, innerFocus, css`
    :host { display: contents; }
    button {
      position: fixed;
      z-index: 10;
      inset-inline-end: calc(20px + env(safe-area-inset-right));
      bottom: calc(20px + env(safe-area-inset-bottom) + var(--neo-scroll-top-lift, 0px));
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      cursor: pointer;
      opacity: 0;
      transform: translateY(12px) scale(.9);
      visibility: hidden;
      transition: opacity var(--neo-close) var(--neo-ease), transform var(--neo-close) var(--neo-ease), visibility 0s var(--neo-close);
    }
    button.shown { opacity: 1; transform: none; visibility: visible; transition-duration: var(--neo-open), var(--neo-open), 0s; transition-delay: 0s; }
    button.shown:active { transform: scale(.94); transition-duration: var(--neo-press); }
  `];

  /** How far the page has to scroll down, in pixels, before the button shows. */
  @property({ type: Number }) threshold = 400;

  @state() private far = false;

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('scroll', this.#check, { passive: true });
    this.#check();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('scroll', this.#check);
  }

  readonly #check = (): void => { this.far = window.scrollY > this.threshold; };

  #top(): void {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    // The button goes away at the top; the focus starts again at the start of the page.
    const main = document.querySelector<HTMLElement>('main, h1') ?? document.body;
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
  }

  protected override render() {
    return html`<button type="button" class="glass ${this.far ? 'shown' : ''}" aria-label=${texts.backToTop} ?inert=${!this.far} @click=${this.#top}>
      <neo-icon name="up"></neo-icon></button>`;
  }
}

define('neo-scroll-top', NeoScrollTop);

declare global {
  interface HTMLElementTagNameMap { 'neo-scroll-top': NeoScrollTop }
}
