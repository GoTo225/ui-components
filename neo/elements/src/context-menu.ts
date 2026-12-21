import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { NeoMenu } from './menu.js';

/** How long a finger has to stay before the menu opens. */
const PRESS = 500;

/**
 * Actions for an area, such as a room on a plan: the menu opens where it was asked for, by a right click,
 * by pressing and holding with a finger, or with the context menu key or Shift F10. It is a neo-menu of glass.
 *
 * @element neo-context-menu
 * @slot - The area the menu is for
 * @slot items - neo-menu-item elements, with hr between groups
 * @fires {CustomEvent<NeoSelectDetail>} neo-select - An entry was chosen. Cancel it to keep the menu open.
 * @fires {CustomEvent<void>} neo-open - The menu opened
 * @fires {CustomEvent<void>} neo-close - The menu closed
 */
export class NeoContextMenu extends NeoMenu {
  static override styles = [NeoMenu.styles, css`
    :host { display: block; }
    .area { border-radius: 28px; -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }
    .area:focus-visible { outline: 2px solid var(--neo-accent); outline-offset: 3px; }
    ::slotted([slot=items]) { flex: none; }
    ::slotted(hr[slot=items]) { width: auto; height: 1px; margin: 4px 14px; border: 0; background: var(--neo-shade); }
  `];

  /** The browser's own menu shows instead, for example while editing text inside. */
  @property({ type: Boolean, reflect: true }) native = false;

  #point = { x: 0, y: 0 };
  #from: HTMLElement | null = null;
  #timer = 0;
  #start = { x: 0, y: 0 };
  #heldAt = -Infinity;

  /** Opens the menu at a place on the screen. */
  openAt(x: number, y: number): void {
    this.#point = { x, y };
    this.#from = (document.activeElement as HTMLElement | null) ?? null;
    if (this.open) this.open = false;
    void this.updateComplete.then(() => { this.open = true; });
  }

  protected override updated(changes: PropertyValues<this>): void {
    super.updated(changes);
    // The finger that held it open lifts outside the menu, and the browser would take that for a press
    // outside. So the panel is a manual popover, and a new press outside closes it.
    if (changes.has('open')) document[this.open ? 'addEventListener' : 'removeEventListener']('pointerdown', this.#outside, true);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener('pointerdown', this.#outside, true);
  }

  #outside = (event: Event): void => {
    if (!event.composedPath().includes(this.renderRoot.querySelector('.panel')!)) this.open = false;
  };

  protected override anchor(): Element {
    const { x, y } = this.#point;
    return { getBoundingClientRect: () => new DOMRect(x, y, 0, 0) } as Element;
  }

  protected override giveFocusBack(): void {
    // Back to what had the focus inside, or else to the area itself.
    const inside = this.#from && this.#from !== this && this.contains(this.#from);
    (inside ? this.#from : this.renderRoot.querySelector<HTMLElement>('.area'))?.focus({ preventScroll: true });
  }

  #menu(event: MouseEvent): void {
    if (this.native) return;
    event.preventDefault();
    clearTimeout(this.#timer);
    // A finger that stayed has opened it already; the browser's own event comes after.
    if (performance.now() - this.#heldAt < 1000) return;
    // The context menu key has no place: use the middle of what has the focus.
    if (event.button !== 2 && event.clientX === 0 && event.clientY === 0) return this.#fromKeys(event.target as Element);
    this.openAt(event.clientX, event.clientY);
  }

  #fromKeys(target: Element): void {
    const box = (target === this ? this.renderRoot.querySelector('.area')! : target).getBoundingClientRect();
    this.openAt(box.left + Math.min(24, box.width / 2), box.top + Math.min(24, box.height / 2));
  }

  #key(event: KeyboardEvent): void {
    if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
      event.preventDefault();
      this.#fromKeys(event.target as Element);
    }
  }

  // Some browsers send no contextmenu for a finger that stays: hold it ourselves.
  #down(event: PointerEvent): void {
    if (event.pointerType === 'mouse' || this.native) return;
    this.#start = { x: event.clientX, y: event.clientY };
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => { this.#heldAt = performance.now(); this.openAt(this.#start.x, this.#start.y); }, PRESS);
  }

  #move(event: PointerEvent): void {
    if (Math.hypot(event.clientX - this.#start.x, event.clientY - this.#start.y) > 10) clearTimeout(this.#timer);
  }

  protected override render() {
    return html`<div class="area" tabindex="0" role="group" aria-label=${this.label || nothing} @contextmenu=${this.#menu} @keydown=${this.#key}
        @pointerdown=${this.#down} @pointermove=${this.#move} @pointerup=${() => clearTimeout(this.#timer)} @pointercancel=${() => clearTimeout(this.#timer)}><slot></slot></div>
      <div class="panel glass" popover="manual" role="menu" tabindex="-1" aria-label=${this.label} @beforetoggle=${this.onToggle} @click=${this.onClick} @keydown=${this.onKey}><slot name="items"></slot></div>`;
  }
}

define('neo-context-menu', NeoContextMenu);

declare global {
  interface HTMLElementTagNameMap { 'neo-context-menu': NeoContextMenu }
}
