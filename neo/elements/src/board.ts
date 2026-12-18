import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setLabel, setRole } from './aria.js';
import './button.js';
import { define } from './define.js';
import './icon.js';
import { base, glass, hiddenText } from './styles.js';
import { fill, texts } from './texts.js';

/** Where a widget goes: its place in the list, and how many of the 12 columns it takes. */
export interface NeoPlace {
  key: string;
  span: number;
}

const SPANS = [3, 4, 6, 8, 12];

/**
 * Lays out the widgets of a dashboard in 12 columns. While editing, they can be moved and made wider.
 * Each widget needs an id or data-key, and takes 4 columns unless data-span says otherwise.
 * The widgets stay where they are in your page, so frameworks are not disturbed. Save layout to keep the result.
 *
 * @element neo-board
 * @slot - The widgets
 * @fires {Event} input - The layout changes, also while dragging
 * @fires {Event} change - The layout has changed
 */
export class NeoBoard extends LitElement {
  static override styles = [base, glass, hiddenText, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); container-type: inline-size; }
    .grid { position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--neo-board-gap, 28px); }
    .cell { position: relative; min-width: 0; grid-column: span var(--span); }
    @container (width < 900px) { .cell { grid-column: span var(--half); } }
    @container (width < 560px) { .grid { grid-template-columns: minmax(0, 1fr); } .cell { grid-column: 1 / -1; } .size { display: none; } }
    .in { height: 100%; }
    ::slotted(*) { height: 100%; }
    .editing .cell { border-radius: 28px; outline: 2px dashed var(--neo-edge); outline-offset: 4px; }
    .held { z-index: 2; }
    .grid .held { outline: 3px solid var(--neo-accent); background: var(--neo-ground); box-shadow: var(--neo-raised-3); }
    .bar { position: absolute; z-index: 1; bottom: -10px; inset-inline-end: 10px; display: flex; gap: 6px; padding: 6px; border-radius: 30px; --neo-ground: var(--neo-glass-hover); }
    .bar neo-button { border-radius: 50%; }
    .move { cursor: grab; touch-action: none; }
    .held .move { cursor: grabbing; }
  `];

  /** Names the dashboard. */
  @property() label = '';

  /** The places, in order. Widgets that are not in it come last. As an attribute it is JSON. */
  @property({ type: Array }) layout: NeoPlace[] = [];

  /** Widgets can be moved and resized, and do nothing else meanwhile. */
  @property({ type: Boolean, reflect: true }) editing = false;

  @state() private widgets: ReadonlyMap<string, HTMLElement> = new Map();
  @state() private held = '';
  @state() private said = '';
  @query('.grid') private grid!: HTMLElement;

  #watch = new MutationObserver(() => this.#collect());
  /** x and y: how far the pointer is from the corner with the handle. */
  #drag: { x: number; y: number; px: number; py: number; before: NeoPlace[] } | null = null;
  /** The widget it just changed places with. It must be left before they change back. */
  #over = '';
  #places: Map<string, DOMRect> | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
    this.#collect();
    this.#watch.observe(this, { childList: true, attributes: true, subtree: true, attributeFilter: ['id', 'data-key', 'data-span'] });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#watch.disconnect();
    this.#end(false);
  }

  #collect(): void {
    const next = new Map<string, HTMLElement>();
    [...this.children].forEach((child, i) => {
      if (!(child instanceof HTMLElement)) return;
      const key = child.dataset['key'] || child.id || String(i);
      next.set(key, child);
      if (child.slot !== `at-${key}`) child.slot = `at-${key}`;
    });
    this.widgets = next;
  }

  /** The layout as it really is: without widgets that are gone, with those that are new. */
  get #all(): NeoPlace[] {
    const known = this.layout.filter((place) => this.widgets.has(place.key));
    const rest = [...this.widgets].filter(([key]) => !known.some((place) => place.key === key));
    return [...known, ...rest.map(([key, widget]) => ({ key, span: Number(widget.dataset['span']) || 4 }))];
  }

  #name(key: string): string {
    const widget = this.widgets.get(key) as (HTMLElement & { heading?: string; label?: string }) | undefined;
    return widget?.heading || widget?.label || widget?.getAttribute('aria-label') || key;
  }

  #cell(key: string): HTMLElement | undefined {
    return [...this.grid.children].find((cell) => (cell as HTMLElement).dataset['key'] === key) as HTMLElement | undefined;
  }

  #say(type: 'input' | 'change'): void {
    this.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
  }

  #set(next: NeoPlace[]): void {
    // Where everything is now, so that it can glide to where it will be.
    this.#places = new Map([...this.grid.children].map((cell) => [(cell as HTMLElement).dataset['key']!, cell.getBoundingClientRect()]));
    this.layout = next;
    this.#say('input');
  }

  #moveTo(key: string, to: number): boolean {
    const all = this.#all;
    const from = all.findIndex((place) => place.key === key);
    if (from < 0 || to < 0 || to >= all.length || to === from) return false;
    all.splice(to, 0, ...all.splice(from, 1));
    this.#set(all);
    return true;
  }

  #resize(key: string, by: 1 | -1): void {
    const all = this.#all;
    const place = all.find((one) => one.key === key)!;
    const span = by > 0 ? SPANS.find((one) => one > place.span) : SPANS.findLast((one) => one < place.span);
    if (!span) return;
    this.#set(all.map((one) => (one.key === key ? { key, span } : one)));
    this.#say('change');
  }

  #key(event: KeyboardEvent, key: string): void {
    const side = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const by = { ArrowRight: side, ArrowLeft: -side, ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!by || this.#drag) return;
    event.preventDefault();
    const at = this.#all.findIndex((place) => place.key === key) + by;
    if (!this.#moveTo(key, at)) return;
    this.said = fill(texts.place, { name: this.#name(key), place: at + 1, all: this.#all.length });
    this.#say('change');
    // Moving it in the page takes the focus away.
    void this.updateComplete.then(() => this.#cell(key)?.querySelector<HTMLElement>('.move')?.focus());
  }

  #down(event: PointerEvent, key: string): void {
    if (event.button || this.#drag) return;
    const cell = this.#cell(key)!.getBoundingClientRect();
    const rtl = getComputedStyle(this).direction === 'rtl';
    this.#drag = { x: event.clientX - (rtl ? cell.left : cell.right), y: event.clientY - cell.bottom, px: event.clientX, py: event.clientY, before: this.#all };
    this.held = key;
    this.#over = '';
    // The grid takes the pointer: the widget itself is moved around in the page, which would lose it.
    this.grid.setPointerCapture(event.pointerId);
    window.addEventListener('keydown', this.#escape, true);
  }

  #move(event: PointerEvent): void {
    if (!this.#drag) return;
    this.#drag.px = event.clientX;
    this.#drag.py = event.clientY;
    if (event.clientY < 60) window.scrollBy(0, -14);
    else if (event.clientY > window.innerHeight - 60) window.scrollBy(0, 14);
    const box = this.grid.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    // offsetLeft and its friends ignore the gliding, so this is where the widgets really belong.
    const hit = ([...this.grid.children] as HTMLElement[]).find((cell) => x >= cell.offsetLeft && x <= cell.offsetLeft + cell.offsetWidth && y >= cell.offsetTop && y <= cell.offsetTop + cell.offsetHeight)?.dataset['key'] ?? '';
    if (hit && hit !== this.held && hit !== this.#over) {
      this.#over = hit;
      this.#moveTo(this.held, this.#all.findIndex((place) => place.key === hit));
    } else if (hit !== this.#over) this.#over = '';
    this.#follow();
  }

  #follow(): void {
    const cell = this.#cell(this.held);
    if (!cell || !this.#drag) return;
    const box = this.grid.getBoundingClientRect();
    // From the corner with the handle: the widget may change its size on the way, the handle stays under the finger.
    const side = cell.offsetLeft + (getComputedStyle(this).direction === 'rtl' ? 0 : cell.offsetWidth);
    cell.style.transform = `translate(${this.#drag.px - this.#drag.x - box.left - side}px, ${this.#drag.py - this.#drag.y - box.top - cell.offsetTop - cell.offsetHeight}px)`;
  }

  #escape = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    this.#end(false);
  };

  #end(keep: boolean): void {
    const drag = this.#drag;
    if (!drag) return;
    window.removeEventListener('keydown', this.#escape, true);
    const key = this.held;
    const cell = this.#cell(key);
    const from = cell?.getBoundingClientRect();
    if (cell) cell.style.transform = '';
    this.#drag = null;
    this.held = '';
    const order = (all: NeoPlace[]) => all.map((place) => place.key).join();
    if (order(drag.before) === order(this.#all)) {
      if (cell && from) this.#glide(cell, from);
      return;
    }
    if (!keep) { this.#set(drag.before); return; }
    if (cell && from) this.#glide(cell, from);
    this.said = fill(texts.place, { name: this.#name(key), place: this.#all.findIndex((place) => place.key === key) + 1, all: this.#all.length });
    this.#say('change');
  }

  #glide(cell: HTMLElement, from: DOMRect): void {
    const to = cell.getBoundingClientRect();
    const x = from.left - to.left;
    const y = from.top - to.top;
    if ((!x && !y) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cell.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('editing') && !this.editing) this.#end(true);
  }

  protected override updated(changed: PropertyValues<this>): void {
    setLabel(this, this.label);
    // Not in CSS: there it would start again whenever a widget changes places.
    if (changed.has('editing') && this.editing && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const bar of this.grid.querySelectorAll('.bar')) bar.animate([{ opacity: 0, transform: 'translateY(8px)' }, {}], { duration: 240, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    }
    const places = this.#places;
    this.#places = null;
    if (places) {
      for (const cell of this.grid.children as HTMLCollectionOf<HTMLElement>) {
        const from = places.get(cell.dataset['key']!);
        if (!from || cell.dataset['key'] === this.held) continue;
        for (const animation of cell.getAnimations()) animation.cancel();
        this.#glide(cell, from);
      }
    }
    this.#follow();
  }

  #bar({ key, span }: NeoPlace) {
    const name = this.#name(key);
    return html`<div class="bar glass" role="group" aria-label=${name}>
      <neo-button class="size" icon-only aria-label=${fill(texts.narrower, { name })} ?disabled=${span <= SPANS[0]!} @click=${() => this.#resize(key, -1)}><neo-icon name="minus"></neo-icon></neo-button>
      <neo-button class="size" icon-only aria-label=${fill(texts.wider, { name })} ?disabled=${span >= 12} @click=${() => this.#resize(key, 1)}><neo-icon name="plus"></neo-icon></neo-button>
      <neo-button class="move" icon-only aria-label=${fill(texts.move, { name })} @pointerdown=${(event: PointerEvent) => this.#down(event, key)} @keydown=${(event: KeyboardEvent) => this.#key(event, key)}><neo-icon name="move"></neo-icon></neo-button>
    </div>`;
  }

  protected override render() {
    return html`
      <div class="grid ${this.editing ? 'editing' : ''}" @pointermove=${this.#move} @pointerup=${() => this.#end(true)} @pointercancel=${() => this.#end(false)}>
        ${repeat(this.#all, (place) => place.key, (place) => html`<div class="cell ${place.key === this.held ? 'held' : ''}" data-key=${place.key} style=${styleMap({ '--span': String(place.span), '--half': place.span <= 3 ? '6' : '12' })}>
          <div class="in" ?inert=${this.editing}><slot name=${`at-${place.key}`}></slot></div>
          ${this.editing ? this.#bar(place) : nothing}
        </div>`)}
      </div>
      <div class="sr" role="status">${this.said}</div>`;
  }
}

define('neo-board', NeoBoard);

declare global {
  interface HTMLElementTagNameMap { 'neo-board': NeoBoard }
}
