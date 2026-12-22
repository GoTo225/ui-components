import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { floating } from './float.js';
import { base, glass } from './styles.js';
import { Tiers, tierStyles, type NeoEntryDetail, type NeoMenuEntry } from './tiers.js';

/**
 * A bar of menus, for an app with many commands. The bar lies on the ground; its menus are glass, and entries
 * in them can open further menus. Once one menu is open, the arrow keys or the mouse go from menu to menu.
 * Too narrow, the bar scrolls sideways.
 *
 * @element neo-menubar
 * @slot start - Before the menus, such as a logo
 * @slot end - After the menus, such as a search field
 * @fires {CustomEvent<NeoEntryDetail>} neo-select - An entry without children was chosen. Cancel it to keep the menu open.
 */
export class NeoMenubar extends LitElement {
  static override styles = [base, glass, floating, tierStyles, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); }
    .wrap { display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 8px 12px; border-radius: 26px; box-shadow: var(--neo-raised-2); }
    .bar {
      display: flex;
      flex: 1;
      gap: 4px;
      min-width: 0;
      margin: -6px;
      padding: 6px;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .bar > .item > .entry { gap: 8px; min-height: 44px; padding: 0 14px; border-radius: 18px; font-size: 15px; font-weight: 650; }
    .bar > .item > .entry > .label { flex: none; }
    .bar > .item > .entry:focus-visible, .bar > .item > .entry[aria-expanded=true] { background: none; box-shadow: var(--neo-sunk-1); }
    @media (hover: hover) { .bar > .item > .entry:hover { background: none; box-shadow: var(--neo-raised-1); } }
    .bar > .item > .entry:focus-visible { outline-offset: 2px; }
    ::slotted([slot=start]) { flex: none; }
    ::slotted([slot=end]) { flex: none; margin-inline-start: auto; }
    @media (forced-colors: active) { .wrap { border: 1px solid CanvasText; } }
  `];

  /** The menus of the bar, each with its entries as children. An entry without children is a plain command. As an attribute it is JSON. */
  @property({ type: Array }) entries: NeoMenuEntry[] = [];

  /** Name for screen readers, such as the name of the app. */
  @property() label = '';

  #current = 0;

  readonly #tiers = new Tiers({
    entries: () => this.entries,
    choose: (entry, from) => {
      const chosen = this.dispatchEvent(new CustomEvent<NeoEntryDetail>('neo-select', {
        detail: { value: entry.value ?? '', entry },
        bubbles: true,
        composed: true,
        cancelable: true,
      }));
      if (!chosen) return;
      const top = this.#tiers.topOf(from);
      this.#tiers.shutAll(this.#bar);
      top?.focus({ preventScroll: true });
    },
  });

  get #bar(): HTMLElement { return this.renderRoot.querySelector<HTMLElement>('.bar')!; }

  /** Only one menu of the bar is a stop for the Tab key: the one used last. */
  protected override updated(): void {
    const tops = [...this.#bar.querySelectorAll<HTMLElement>(':scope > .item > .entry')];
    this.#current = Math.min(this.#current, Math.max(0, tops.length - 1));
    tops.forEach((top, i) => top.setAttribute('tabindex', i === this.#current ? '0' : '-1'));
  }

  #onFocus(event: FocusEvent): void {
    const tops = [...this.#bar.querySelectorAll<HTMLElement>(':scope > .item > .entry')];
    const at = tops.indexOf(event.target as HTMLElement);
    if (at < 0 || at === this.#current) return;
    this.#current = at;
    this.updated();
  }

  protected override render() {
    return html`<div class="wrap"><slot name="start"></slot>
      <div class="bar" role="menubar" aria-label=${this.label || nothing} @focusin=${this.#onFocus} @keydown=${this.#tiers.onKey}
        @click=${this.#tiers.onClick} @pointerdown=${this.#tiers.onDown} @pointerover=${this.#tiers.onOver}>${this.#tiers.entries(this.entries, '', true)}</div>
      <slot name="end"></slot></div>`;
  }
}

define('neo-menubar', NeoMenubar);

declare global {
  interface HTMLElementTagNameMap { 'neo-menubar': NeoMenubar }
}
