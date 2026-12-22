import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { define } from './define.js';
import { flip, rectsOf } from './flip.js';
import './icon.js';
import { optionOf, type NeoOption } from './list.js';
import { base, hiddenText, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * Puts things in an order, such as which rooms warm up first.
 * An entry is moved by its grip, by the buttons beside the list, or with Alt and the arrow keys.
 *
 * @element neo-order-list
 * @fires {Event} change - The user moved an entry
 */
export class NeoOrderList extends LitElement {
  static override styles = [base, innerFocus, hiddenText, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.3; }
    .wrap { display: flex; gap: 16px; }
    .list { position: relative; display: flex; flex: 1; flex-direction: column; gap: 4px; min-width: 0; max-height: var(--neo-order-list-height, none); padding: 8px; border-radius: 24px; box-shadow: var(--neo-sunk-1); overflow: auto; overscroll-behavior: contain; }
    .option {
      display: flex;
      flex: none;
      align-items: center;
      gap: 12px;
      min-height: 48px;
      padding-inline-start: 14px;
      border-radius: 16px;
      background: var(--neo-ground);
      outline: none;
      font-weight: 600;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      transition: box-shadow var(--neo-move) var(--neo-ease), color var(--neo-close);
    }
    .option[aria-selected=true] { box-shadow: var(--neo-raised-1); color: var(--neo-accent); }
    .option:focus-visible { outline: 3px solid var(--neo-accent); outline-offset: -3px; }
    .n { width: 20px; color: var(--neo-muted); font-variant-numeric: tabular-nums; }
    .words { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .grip { display: grid; flex: none; place-items: center; width: 44px; height: 48px; color: var(--neo-muted); cursor: grab; touch-action: none; }
    .dragging .option { transition: transform 160ms var(--neo-ease), box-shadow var(--neo-move) var(--neo-ease); }
    .dragging .option.lift { position: relative; z-index: 1; box-shadow: var(--neo-raised-2); transition: box-shadow var(--neo-move) var(--neo-ease); cursor: grabbing; }
    .dragging .grip { cursor: grabbing; }
    .moves { display: flex; flex-direction: column; justify-content: center; gap: 14px; }
    .move { display: grid; place-items: center; width: 48px; height: 48px; padding: 0; border: 0; border-radius: 16px; background: var(--neo-ground); box-shadow: var(--neo-raised-1); cursor: pointer; transition: box-shadow var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease); }
    @media (hover: hover) { .move:hover:not(:disabled) { box-shadow: var(--neo-raised-2); } }
    .move:active:not(:disabled) { box-shadow: var(--neo-sunk-1); color: var(--neo-accent); transform: scale(.96); transition-duration: var(--neo-press); }
    .move:disabled { border: 1px dashed var(--neo-edge); box-shadow: none; color: var(--neo-muted); cursor: not-allowed; }
    @media (forced-colors: active) { .option[aria-selected=true] { forced-color-adjust: none; background: Highlight; color: HighlightText; } .move { border: 1px solid ButtonText; } }
  `];

  /** The entries, in their order: strings, or objects with value and label. Moving one replaces it. As an attribute it is JSON. */
  @property({ type: Array }) items: NeoOption[] = [];

  /** Name for screen readers. */
  @property() label = '';

  /** The entry that the buttons move. */
  @state() private chosen = '';

  /** What was said last, for screen readers. */
  @state() private said = '';

  #drag?: { from: number; to: number; y: number; step: number; rows: HTMLElement[]; lift: HTMLElement };

  get #rows(): HTMLElement[] { return [...this.renderRoot.querySelectorAll<HTMLElement>('.option')]; }

  /** Moves an entry from one place to another and slides the others along. */
  #move(from: number, to: number, before = rectsOf(this.#rows)): void {
    const list = this.items.map(optionOf);
    if (from === to || to < 0 || to >= list.length) return;
    const items = [...this.items];
    const [one] = items.splice(from, 1);
    items.splice(to, 0, one!);
    this.items = items;
    const { label } = list[from]!;
    this.said = fill(texts.movedTo, { label, value: to + 1, max: list.length });
    this.dispatchEvent(new Event('change', { bubbles: true }));
    // Moving an entry in the page takes the focus off it: it gets it back.
    const kept = this.shadowRoot!.activeElement?.classList.contains('option');
    this.chosen = list[from]!.value;
    void this.updateComplete.then(() => {
      if (kept) this.renderRoot.querySelector<HTMLElement>(`.option[data-value="${CSS.escape(this.chosen)}"]`)?.focus({ preventScroll: true });
      flip(before, this.#rows);
    });
  }

  #step(way: number): void {
    const at = this.items.map(optionOf).findIndex((one) => one.value === this.chosen);
    if (at < 0) return;
    this.#move(at, at + way);
    // A button that can go no further loses the focus: it stays with the entry.
    void this.updateComplete.then(() => {
      const now = this.shadowRoot!.activeElement as HTMLButtonElement | null;
      if (!now || now.disabled) this.#choose(this.chosen);
    });
  }

  #choose(value: string): void {
    this.chosen = value;
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(`.option[data-value="${CSS.escape(value)}"]`)?.focus());
  }

  #key(event: KeyboardEvent): void {
    const list = this.items.map(optionOf);
    const at = list.findIndex((one) => one.value === (event.target as HTMLElement).dataset['value']);
    if (at < 0) return;
    const to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: list.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (event.altKey || event.ctrlKey || event.metaKey) this.#move(at, Math.max(0, Math.min(list.length - 1, to)));
    else if (list[to]) this.#choose(list[to].value);
  }

  #down(event: PointerEvent, value: string): void {
    if (event.button !== 0 || this.#drag) return;
    event.preventDefault();
    const rows = this.#rows;
    const lift = rows.find((row) => row.dataset['value'] === value)!;
    const from = rows.indexOf(lift);
    const step = rows.length > 1 ? rows[1]!.getBoundingClientRect().top - rows[0]!.getBoundingClientRect().top : lift.offsetHeight;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.chosen = value;
    lift.focus({ preventScroll: true });
    lift.classList.add('lift');
    lift.parentElement!.classList.add('dragging');
    this.#drag = { from, to: from, y: event.clientY, step, rows, lift };
  }

  #drift(event: PointerEvent): void {
    const drag = this.#drag;
    if (!drag) return;
    const { from, step, rows, lift } = drag;
    const y = Math.max(-from * step, Math.min((rows.length - 1 - from) * step, event.clientY - drag.y));
    lift.style.transform = `translateY(${y}px)`;
    drag.to = Math.max(0, Math.min(rows.length - 1, Math.round(from + y / step)));
    rows.forEach((row, i) => {
      if (row === lift) return;
      const shift = from < i && i <= drag.to ? -step : drag.to <= i && i < from ? step : 0;
      row.style.transform = shift ? `translateY(${shift}px)` : '';
    });
  }

  #drop(): void {
    const drag = this.#drag;
    if (!drag) return;
    this.#drag = undefined;
    const before = rectsOf(drag.rows);
    drag.lift.parentElement!.classList.remove('dragging');
    drag.lift.classList.remove('lift');
    for (const row of drag.rows) row.style.transform = '';
    if (drag.to !== drag.from) this.#move(drag.from, drag.to, before);
    else flip(before, drag.rows);
  }

  protected override render() {
    const list = this.items.map(optionOf);
    const at = list.findIndex((one) => one.value === this.chosen);
    const stop = at >= 0 ? at : 0;
    return html`<div class="wrap">
      <div class="list" role="listbox" aria-label=${this.label || nothing} @keydown=${this.#key}>
        ${repeat(list, (one) => one.value, (one, i) => html`<div class="option" role="option" data-value=${one.value} tabindex=${i === stop ? 0 : -1}
          aria-selected=${i === at ? 'true' : 'false'} aria-posinset=${i + 1} aria-setsize=${list.length} @click=${() => this.#choose(one.value)}>
          <span class="n" aria-hidden="true">${i + 1}</span><span class="words">${one.label}</span>
          <span class="grip" aria-hidden="true" @pointerdown=${(event: PointerEvent) => this.#down(event, one.value)} @pointermove=${this.#drift} @pointerup=${this.#drop} @pointercancel=${this.#drop} @lostpointercapture=${this.#drop}><neo-icon name="grip"></neo-icon></span>
        </div>`)}
      </div>
      <div class="moves">
        <button type="button" class="move" aria-label=${texts.moveUp} ?disabled=${at <= 0} @click=${() => this.#step(-1)}><neo-icon name="up"></neo-icon></button>
        <button type="button" class="move" aria-label=${texts.moveDown} ?disabled=${at < 0 || at >= list.length - 1} @click=${() => this.#step(1)}><neo-icon name="down"></neo-icon></button>
      </div>
    </div>
    <p class="sr" role="status">${this.said}</p>`;
  }
}

define('neo-order-list', NeoOrderList);

declare global {
  interface HTMLElementTagNameMap { 'neo-order-list': NeoOrderList }
}
