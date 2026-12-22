import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import './icon.js';
import { elsewhere, link, navigate, type NeoNavItem } from './nav.js';
import { base, glass } from './styles.js';

/**
 * The three to five main places of an app on a phone, at the bottom of the screen within reach of the thumb.
 * It floats above the page, so it is glass. The current place sits in the same drop as every button group:
 * hold it and it follows the finger; letting go goes there.
 *
 * @element neo-bottom-bar
 * @fires {CustomEvent<NeoNavigateDetail>} neo-navigate - The user goes to a place. Cancel it to stay, for example to let a router go instead.
 * @fires {Event} change - The current place changed
 */
export class NeoBottomBar extends LitElement {
  static override styles = [base, glass, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); }
    :host([fixed]) {
      position: fixed;
      z-index: 10;
      inset-inline: 12px;
      bottom: calc(12px + env(safe-area-inset-bottom));
      max-width: 560px;
      margin-inline: auto;
    }
    nav { padding: 6px; border-radius: 32px; }
    .track { position: relative; display: flex; touch-action: pan-y; }
    .thumb {
      position: absolute;
      inset-block: 0;
      inset-inline-start: calc(100% / var(--count) * var(--at));
      width: calc(100% / var(--count));
      border-radius: 26px;
      background: var(--neo-glass-hover);
      box-shadow: var(--neo-raised-1);
      pointer-events: none;
      transition:
        inset-inline-start var(--neo-move) var(--neo-pop), inset-block var(--neo-move) var(--neo-pop), transform var(--neo-move) var(--neo-pop),
        background-color var(--neo-press), box-shadow var(--neo-move) var(--neo-ease), opacity var(--neo-move);
    }
    /* Held, it is the drop of every button group: clear, above the words, and a little larger. */
    .held .thumb {
      z-index: 1;
      inset-block: -6px;
      transform: scaleX(1.06);
      background: rgba(255, 255, 255, .07);
      box-shadow:
        0 0 0 .5px var(--neo-glass-shade), 0 12px 30px var(--neo-glass-shade),
        inset 1.5px 1.5px 1px -.5px var(--neo-glass-rim), inset -1px -1px 1px var(--neo-glass-glow), inset 0 0 14px var(--neo-glass-glow);
      -webkit-backdrop-filter: saturate(1.3);
      backdrop-filter: saturate(1.3);
    }
    .go {
      position: relative;
      display: flex;
      flex: 1 1 0;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-width: 0;
      min-height: 58px;
      padding: 4px 2px;
      border: 0;
      border-radius: 26px;
      background: none;
      color: inherit;
      font: inherit;
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      touch-action: pan-y;
      transition: color var(--neo-press);
    }
    .go.now { color: var(--neo-accent); }
    .held .go.now { color: inherit; }
    .held .here > .go { color: var(--neo-accent); }
    .go[aria-disabled=true] { opacity: .5; cursor: not-allowed; }
    .go:focus-visible { outline: 3px solid var(--neo-accent); outline-offset: -3px; }
    .label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .badge {
      position: absolute;
      inset-inline-start: calc(50% + 2px);
      top: 6px;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: 9px;
      background: var(--neo-accent);
      color: var(--neo-on-accent);
      font-size: 11px;
      font-weight: 800;
      line-height: 18px;
      text-align: center;
    }
    @media (forced-colors: active) {
      .go.now { outline: 2px solid Highlight; }
      .held .thumb { outline: 2px solid Highlight; }
    }
  `];

  /** The places, three to five. As an attribute it is JSON. */
  @property({ type: Array }) items: NeoNavItem[] = [];

  /** The value of the place shown now. */
  @property() value = '';

  /** Name for screen readers. */
  @property() label = '';

  /** Stays at the bottom of the screen while the page scrolls. */
  @property({ type: Boolean, reflect: true }) fixed = false;

  /** Where the drop is while it is held. Nowhere is gone to yet. */
  @state() private held: number | null = null;
  #press: { id: number; x: number; dragged: boolean } | null = null;
  #justHeld = false;

  #at(event: PointerEvent): number {
    const box = this.renderRoot.querySelector('.track')!.getBoundingClientRect();
    const part = (event.clientX - box.left) / box.width;
    const rtl = getComputedStyle(this).direction === 'rtl';
    return Math.max(0, Math.min(this.items.length - 1, Math.floor((rtl ? 1 - part : part) * this.items.length)));
  }

  #down(event: PointerEvent): void {
    if (elsewhere(event) || !this.items.length) return;
    this.#press = { id: event.pointerId, x: event.clientX, dragged: false };
    this.held = this.#at(event);
  }

  // A tap stays the link's own, so the browser can follow it. Only a finger that moves takes the drop along.
  #move(event: PointerEvent): void {
    const press = this.#press;
    if (!press || event.pointerId !== press.id) return;
    if (!press.dragged && Math.abs(event.clientX - press.x) > 6) {
      press.dragged = true;
      (event.currentTarget as Element).setPointerCapture(press.id);
    }
    if (press.dragged) {
      const at = this.#at(event);
      if (!this.items[at]!.disabled) this.held = at;
    }
  }

  #up(cancel: boolean): void {
    const press = this.#press;
    const at = this.held;
    this.#press = null;
    this.held = null;
    if (!press?.dragged || cancel || at === null) return;
    // The click that follows still means the place where it all began.
    this.#justHeld = true;
    setTimeout(() => { this.#justHeld = false; }, 50);
    const item = this.items[at]!;
    if (item.value === this.value) return;
    if (navigate(this, item) && item.href) window.location.assign(item.href);
  }

  #click(item: NeoNavItem, event: MouseEvent): void {
    if (event.detail && this.#justHeld) {
      event.preventDefault();
      return;
    }
    navigate(this, item, event);
  }

  protected override render() {
    const at = this.items.findIndex((item) => item.value === this.value);
    const now = this.held ?? at;
    return html`<nav class="glass" aria-label=${this.label || nothing}>
      <div class="track ${this.held === null ? '' : 'held'}" style=${styleMap({ '--count': String(Math.max(1, this.items.length)), '--at': String(Math.max(0, now)) })}
        @pointerdown=${this.#down} @pointermove=${this.#move} @pointerup=${() => this.#up(false)} @pointercancel=${() => this.#up(true)}>
        <span class="thumb" style=${styleMap({ opacity: now < 0 ? '0' : '1' })}></span>
        ${this.items.map((item, i) => {
          // The count comes after the words, so that the name reads "Alerts 3"; it is drawn on the icon.
          const content = html`${item.icon ? html`<neo-icon name=${item.icon}></neo-icon>` : nothing}<span class="label">${item.label}</span>${item.badge === undefined || item.badge === '' ? nothing : html`<span class="badge">${item.badge}</span>`}`;
          return html`<span style="display: contents" class=${i === this.held ? 'here' : ''}>${link(item, i === at, content, (event) => this.#click(item, event))}</span>`;
        })}
      </div>
    </nav>`;
  }
}

define('neo-bottom-bar', NeoBottomBar);

declare global {
  interface HTMLElementTagNameMap { 'neo-bottom-bar': NeoBottomBar }
}
