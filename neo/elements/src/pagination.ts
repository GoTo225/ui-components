import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import './icon.js';
import { base, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/** The pages to show around the current one: always the first and the last, the neighbours, and gaps as null. */
function around(page: number, pages: number): (number | null)[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const from = page <= 4 ? 2 : page >= pages - 3 ? pages - 4 : page - 1;
  const to = page <= 4 ? 5 : page >= pages - 3 ? pages - 1 : page + 1;
  return [1, ...(from > 2 ? [null] : []), ...Array.from({ length: to - from + 1 }, (_, i) => from + i), ...(to < pages - 1 ? [null] : []), pages];
}

/**
 * Pages of a long list, such as the event log. The current page is pressed into the ground.
 * Where the numbers do not fit, as on a phone, it shows "3 of 12" between the arrows.
 *
 * @element neo-pagination
 * @fires {Event} change - The user went to another page
 */
export class NeoPagination extends LitElement {
  static override styles = [base, innerFocus, css`
    :host { display: block; min-width: 0; container-type: inline-size; color: var(--neo-ink); }
    nav { display: flex; justify-content: center; }
    ol { display: flex; align-items: center; gap: 8px; margin: 0; padding: 4px; list-style: none; }
    button {
      display: grid;
      place-items: center;
      min-width: 44px;
      height: 44px;
      padding: 0 10px;
      border: 0;
      border-radius: 16px;
      background: none;
      font-size: 15px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
      box-shadow: var(--neo-raised-1);
      transition: box-shadow var(--neo-move) var(--neo-ease), color var(--neo-press), transform var(--neo-press);
    }
    button:active:not(:disabled) { transform: scale(.95); box-shadow: var(--neo-sunk-1); }
    button[aria-current=page] { color: var(--neo-accent); box-shadow: var(--neo-sunk-1); cursor: default; }
    button:disabled { opacity: .45; box-shadow: none; cursor: not-allowed; }
    :host(:dir(rtl)) .arrow neo-icon { transform: scaleX(-1); }
    .gap { min-width: 20px; color: var(--neo-muted); text-align: center; }
    .of { display: none; padding: 0 12px; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
    @container (max-width: 440px) {
      .number, .gap { display: none; }
      .of { display: block; }
    }
    @media (forced-colors: active) {
      button { border: 1px solid ButtonText; }
      button[aria-current=page] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
    }
  `];

  /** The current page, from 1. */
  @property({ type: Number }) page = 1;

  /** How many entries there are in all. */
  @property({ type: Number }) total = 0;

  /** How many entries one page holds. */
  @property({ type: Number }) size = 10;

  /** Name for screen readers. */
  @property() label = '';

  /** How many pages there are. */
  get pages(): number {
    return Math.max(1, Math.ceil(this.total / Math.max(1, this.size)));
  }

  #go(page: number, event: Event): void {
    const next = Math.max(1, Math.min(this.pages, page));
    if (next === this.page) return;
    this.page = next;
    this.dispatchEvent(new Event('change', { bubbles: true }));
    // The button pressed may be gone, as an arrow at the end: then the focus stays on the current page.
    const pressed = event.currentTarget as HTMLElement;
    void this.updateComplete.then(() => {
      if (pressed.isConnected && !(pressed as HTMLButtonElement).disabled) return;
      this.renderRoot.querySelector<HTMLElement>('[aria-current=page]:not(:disabled)')?.focus();
    });
  }

  protected override render() {
    const pages = this.pages;
    const page = Math.max(1, Math.min(pages, this.page));
    return html`<nav aria-label=${this.label || texts.pages}><ol>
      <li><button type="button" class="arrow" aria-label=${texts.previousPage} ?disabled=${page <= 1} @click=${(event: Event) => this.#go(page - 1, event)}><neo-icon name="left"></neo-icon></button></li>
      ${around(page, pages).map((n) => n === null
        ? html`<li class="gap" aria-hidden="true">…</li>`
        : html`<li class="number"><button type="button" aria-label=${fill(texts.pageOf, { value: n, max: pages })} aria-current=${n === page ? 'page' : nothing} @click=${(event: Event) => this.#go(n, event)}>${n}</button></li>`)}
      <li class="of" aria-live="polite">${fill(texts.pageOf, { value: page, max: pages })}</li>
      <li><button type="button" class="arrow" aria-label=${texts.nextPage} ?disabled=${page >= pages} @click=${(event: Event) => this.#go(page + 1, event)}><neo-icon name="right"></neo-icon></button></li>
    </ol></nav>`;
  }
}

define('neo-pagination', NeoPagination);

declare global {
  interface HTMLElementTagNameMap { 'neo-pagination': NeoPagination }
}
