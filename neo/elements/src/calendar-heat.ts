import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setLabel, setRole } from './aria.js';
import { DAY, firstDayOf, parse, today, write } from './calendar.js';
import { define } from './define.js';
import { clamp, format, localeOf } from './format.js';
import { base, glass, hiddenText, innerFocus } from './styles.js';
import { texts } from './texts.js';

/** The day that was chosen: its date, as 2026-12-18, and its value. */
export interface NeoCalendarDay { date: string; value: number | null }

interface Cell { day: number; value: number | null; future: boolean }

const WEEK = 7 * DAY;

/**
 * One value per day, one column per week, up to today: the stronger the colour, the more.
 * Months are named above the week they start in. Today is ringed, a day without a value is dashed.
 * Point, tap or use the arrow keys to read a day.
 *
 * @element neo-calendar-heat
 * @fires {CustomEvent<NeoCalendarDay>} change - A day was chosen with a click, a tap or Enter
 */
export class NeoCalendarHeat extends LitElement {
  static override styles = [base, innerFocus, glass, hiddenText, css`
    :host { --min: 8px; position: relative; display: block; min-width: 0; color: var(--neo-muted); font-size: 13px; line-height: 20px; }
    @media (pointer: coarse) { :host { --min: 24px; } }
    .box { position: relative; }
    .scroll { overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: thin; padding-bottom: 2px; }
    .grid { display: grid; grid-template-rows: 20px repeat(7, auto); border-radius: 8px; touch-action: pan-x pan-y; cursor: crosshair; }
    .month { grid-row: 1; white-space: nowrap; align-self: end; }
    /* The weekdays stay in view while the weeks scroll under them. */
    .cover { grid-column: 1; grid-row: 1 / -1; position: sticky; inset-inline-start: 0; z-index: 1; margin-inline-end: -4px; background: var(--neo-ground); }
    .weekday { grid-column: 1; position: sticky; inset-inline-start: 0; z-index: 2; padding-inline-end: 8px; align-self: center; }
    i { display: block; aspect-ratio: 1; min-width: 0; border-radius: 22%; background: var(--c); }
    i.none { background: none; border: 1.5px dashed var(--neo-edge); }
    i.future { background: none; }
    i.today { outline: 2px solid var(--neo-accent); outline-offset: 2px; }
    i.on { position: relative; z-index: 1; outline: 3px solid var(--neo-ink); outline-offset: -1px; }
    .tip {
      position: absolute;
      z-index: 2;
      top: 0;
      left: 0;
      width: max-content;
      min-width: 130px;
      padding: 10px 16px;
      border-radius: 20px;
      color: var(--neo-ink);
      font-size: 15px;
      line-height: 1.5;
      pointer-events: none;
      visibility: hidden;
      opacity: 0;
      transition: opacity var(--neo-close), visibility var(--neo-close);
    }
    .tip.show { visibility: visible; opacity: 1; transition-duration: var(--neo-press); }
    .tip b { display: block; font-variant-numeric: tabular-nums; font-weight: 500; }
    .foot { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; margin-top: 12px; font-size: 14px; }
    .read { color: var(--neo-ink); font-size: 15px; font-weight: 600; }
    .scale { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-inline-start: auto; }
    .scale .bar { width: 96px; height: 10px; border-radius: 5px; background: var(--bar); }
    :host(:dir(rtl)) .scale .bar { transform: scaleX(-1); }
    .scale .gap { display: inline-flex; align-items: center; gap: 6px; margin-inline-start: 8px; }
    .scale .gap i { width: 12px; aspect-ratio: 1; box-sizing: border-box; border-radius: 3px; }
    table { width: 100%; border-collapse: collapse; color: var(--neo-ink); font-size: 15px; }
    th, td { height: 40px; padding: 0 12px 0 0; border-bottom: 1px solid var(--neo-shade); text-align: end; font-variant-numeric: tabular-nums; white-space: nowrap; }
    th:first-child { text-align: start; }
    thead th { color: var(--neo-muted); }
    .sheet { overflow-x: auto; }
    @media (forced-colors: active) { i, .scale .bar { forced-color-adjust: none; } i.on { outline-color: Highlight; } }
  `];

  /** What it shows, for example "Energy per day". Read out with every day. */
  @property() label = '';

  /** One number a day, from start on. null is a day without a value. As an attribute it is JSON. */
  @property({ type: Array }) values: (number | null)[] = [];

  /** The day of the first value, as 2026-08-31. Without it, the last value is today. */
  @property() start = '';

  /** How many weeks it shows, up to today. Without it, from the first value on. */
  @property({ type: Number }) weeks: number | undefined;

  /** Goes behind each value, for example "kWh". */
  @property() unit = '';

  /** How many decimals to show. Without it, up to two. */
  @property({ type: Number }) digits: number | undefined;

  /** sequential: one colour, more is stronger. diverging: two colours around a normal value. */
  @property() scale: 'sequential' | 'diverging' = 'sequential';

  /** The middle of a diverging scale. Without it, the average of each weekday. */
  @property({ type: Number }) normal: number | undefined;

  /** The value with the palest colour. Without it, the lowest value. */
  @property({ type: Number }) min: number | undefined;

  /** The value with the strongest colour. Without it, the highest value. */
  @property({ type: Number }) max: number | undefined;

  /** The sentence below. Pointing at a day replaces it with that day. */
  @property() note = '';

  /** Shows the days as a table instead, one row a week. */
  @property({ type: Boolean }) table = false;

  @state() private active = -1;
  #shownFor = '';

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
  }

  /** The days in their columns, from the first shown week to the end of this week. */
  get #cells(): Cell[] {
    const now = today();
    const first = firstDayOf(localeOf(this));
    const weekStart = (day: number) => day - ((new Date(day).getUTCDay() - first % 7 + 7) % 7) * DAY;
    const given = parse(this.start);
    const from = Number.isNaN(given) ? now - Math.max(0, this.values.length - 1) * DAY : given;
    const end = weekStart(now);
    const begin = this.weeks && this.weeks > 0 ? end - (Math.round(this.weeks) - 1) * WEEK : weekStart(Math.min(from, now));
    const count = (end - begin) / WEEK * 7 + 7;
    return Array.from({ length: count }, (_, i) => {
      const day = begin + i * DAY;
      const at = Math.round((day - from) / DAY);
      return { day, value: at >= 0 && at < this.values.length ? this.values[at] ?? null : null, future: day > now };
    });
  }

  #date(day: number, style: 'long' | 'short' = 'long'): string {
    return new Intl.DateTimeFormat(localeOf(this), style === 'long' ? { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' } : { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(day);
  }

  #say(value: number | null): string {
    return value === null ? texts.noReading : format(this, value, this.unit, this.digits);
  }

  /** The colour of one day. */
  #colour(cells: Cell[]): (cell: Cell, i: number) => string {
    const known = cells.filter((cell) => cell.value !== null && !cell.future).map((cell) => cell.value!);
    if (this.scale === 'diverging') {
      const usual = Array.from({ length: 7 }, (_, row) => {
        const own = cells.filter((cell, i) => i % 7 === row && cell.value !== null && !cell.future).map((cell) => cell.value!);
        return this.normal ?? (own.length ? own.reduce((a, b) => a + b, 0) / own.length : 0);
      });
      const reach = Math.max(1e-9, ...cells.map((cell, i) => cell.value === null ? 0 : Math.abs(cell.value - usual[i % 7]!)));
      return (cell, i) => {
        const part = clamp((cell.value! - usual[i % 7]!) / reach, -1, 1);
        // Near normal is grey, so that only real differences get a colour.
        if (Math.abs(part) < .15) return 'color-mix(in srgb, var(--neo-edge) 35%, var(--neo-ground))';
        return `color-mix(in srgb, var(${part < 0 ? '--neo-series-3' : '--neo-series-2'}) ${(25 + Math.abs(part) * 75).toFixed(1)}%, var(--neo-ground))`;
      };
    }
    const low = this.min ?? Math.min(...known);
    const high = Math.max(low + 1e-9, this.max ?? Math.max(...known));
    return (cell) => `color-mix(in srgb, var(--neo-series-1) ${(12 + clamp((cell.value! - low) / (high - low), 0, 1) * 88).toFixed(1)}%, var(--neo-ground))`;
  }

  #months(cells: Cell[]): { column: number; name: string }[] {
    const name = new Intl.DateTimeFormat(localeOf(this), { month: 'short', timeZone: 'UTC' });
    const found: { column: number; name: string }[] = [];
    for (let column = 0; column * 7 < cells.length; column++) {
      const days = cells.slice(column * 7, column * 7 + 7).map((cell) => cell.day);
      const first = days.find((day) => new Date(day).getUTCDate() === 1);
      if (first !== undefined || column === 0) found.push({ column, name: name.format(first ?? days[0]!) });
    }
    // A label needs three columns; the first one gives way to a month that starts right after it.
    return found.filter((one, i) => !found[i + 1] || found[i + 1]!.column - one.column >= 3);
  }

  #choose(i: number, cells: Cell[]): void {
    const cell = cells[i];
    if (!cell || cell.future) return;
    this.active = i;
    this.dispatchEvent(new CustomEvent<NeoCalendarDay>('change', { bubbles: true, detail: { date: write(cell.day), value: cell.value } }));
  }

  #point(event: PointerEvent): void {
    const target = (event.target as Element).closest<HTMLElement>('i[data-i]');
    if (!target) return;
    const i = Number(target.dataset['i']);
    if (!this.#cells[i]?.future) this.active = i;
  }

  #key(event: KeyboardEvent): void {
    const cells = this.#cells;
    const last = cells.findLastIndex((cell) => !cell.future);
    if (event.key === 'Escape') { this.active = -1; return; }
    if ((event.key === 'Enter' || event.key === ' ') && this.active >= 0) { event.preventDefault(); this.#choose(this.active, cells); return; }
    const side = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const by = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7 * side, ArrowRight: 7 * side, PageUp: -28, PageDown: 28 }[event.key];
    let next = by === undefined ? null : this.active < 0 ? last : this.active + by;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = last;
    if (next === null) return;
    event.preventDefault();
    this.active = clamp(next, 0, last);
  }

  protected override updated(): void {
    setLabel(this, this.label);
    const scroll = this.renderRoot.querySelector<HTMLElement>('.scroll');
    // Wider than its room, it opens on the newest weeks; swiping shows older ones.
    const key = `${this.start}|${this.weeks}|${this.values.length}`;
    if (scroll && key !== this.#shownFor && scroll.scrollWidth > scroll.clientWidth) {
      this.#shownFor = key;
      scroll.scrollLeft = getComputedStyle(this).direction === 'rtl' ? -scroll.scrollWidth : scroll.scrollWidth;
    }
    this.#place();
  }

  /** The glass with the day floats above it, or below it in the top rows. */
  #place(): void {
    const tip = this.renderRoot.querySelector<HTMLElement>('.tip');
    const cell = this.renderRoot.querySelector<HTMLElement>('i.on');
    if (!tip || !cell) return;
    const box = tip.parentElement!.getBoundingClientRect();
    const at = cell.getBoundingClientRect();
    const left = at.left - box.left + at.width / 2 - tip.offsetWidth / 2;
    tip.style.left = `${clamp(left, 0, Math.max(0, box.width - tip.offsetWidth))}px`;
    tip.style.top = `${this.active % 7 < 2 ? at.bottom - box.top + 8 : at.top - box.top - tip.offsetHeight - 8}px`;
  }

  #sheet(cells: Cell[]) {
    const weekday = new Intl.DateTimeFormat(localeOf(this), { weekday: 'short', timeZone: 'UTC' });
    const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7)).reverse();
    return html`<table>
      <caption class="sr">${this.label}</caption>
      <thead><tr><th scope="col">${texts.weekOf}</th>${cells.slice(0, 7).map((cell) => html`<th scope="col">${weekday.format(cell.day)}</th>`)}</tr></thead>
      <tbody>${weeks.map((week) => html`<tr><th scope="row">${this.#date(week[0]!.day, 'short')}</th>${week.map((cell) => html`<td>${cell.future ? '' : this.#say(cell.value)}</td>`)}</tr>`)}</tbody>
    </table>`;
  }

  protected override render() {
    const cells = this.#cells;
    const columns = cells.length / 7;
    const colour = this.#colour(cells);
    const now = today();
    const weekday = new Intl.DateTimeFormat(localeOf(this), { weekday: 'short', timeZone: 'UTC' });
    const at = cells[this.active];
    const read = at ? `${this.#date(at.day)}: ${this.#say(at.value)}` : this.note;
    const missing = cells.some((cell) => !cell.future && cell.value === null);
    const bar = this.scale === 'diverging'
      ? 'linear-gradient(to right, var(--neo-series-3), color-mix(in srgb, var(--neo-edge) 35%, var(--neo-ground)), var(--neo-series-2))'
      : 'linear-gradient(to right, color-mix(in srgb, var(--neo-series-1) 12%, var(--neo-ground)), var(--neo-series-1))';
    if (this.table) return html`<div class="sheet" tabindex="0" role="group" aria-label=${this.label || texts.category}>${this.#sheet(cells)}</div>`;
    return html`
      <div class="box">
        <div class="scroll">
          <div class="grid" tabindex="0" role="group" aria-label=${this.label || texts.category}
            style=${styleMap({ 'grid-template-columns': `auto repeat(${columns}, minmax(var(--min), 1fr))`, gap: columns > 30 ? '2px' : '4px' })}
            @pointermove=${this.#point} @pointerdown=${this.#point} @click=${(event: MouseEvent) => { const i = Number((event.target as HTMLElement).dataset['i'] ?? NaN); if (!Number.isNaN(i)) this.#choose(i, cells); }}
            @keydown=${this.#key} @blur=${() => { this.active = -1; }}
            @pointerleave=${(event: PointerEvent) => { if (event.pointerType !== 'touch') this.active = -1; }}>
            ${this.#months(cells).map((one) => html`<span class="month" aria-hidden="true" style=${styleMap({ 'grid-column': `${one.column + 2} / span 3` })}>${one.name}</span>`)}
            <span class="cover" aria-hidden="true"></span>
            ${[0, 2, 4].map((row) => html`<span class="weekday" aria-hidden="true" style=${styleMap({ 'grid-row': String(row + 2) })}>${weekday.format(cells[row]!.day)}</span>`)}
            ${cells.map((cell, i) => {
              const kind = cell.future ? 'future' : cell.value === null ? 'none' : '';
              return html`<i data-i=${i} class="${kind} ${cell.day === now ? 'today' : ''} ${i === this.active ? 'on' : ''}"
                style=${styleMap({ 'grid-column': String(Math.floor(i / 7) + 2), 'grid-row': String(i % 7 + 2), '--c': kind ? 'none' : colour(cell, i) })}></i>`;
            })}
          </div>
        </div>
        <div class="tip glass ${at ? 'show' : ''}" aria-hidden="true">${at ? html`${this.#date(at.day)}<b>${this.#say(at.value)}</b>` : nothing}</div>
      </div>
      <div class="foot"><span class="read" role="status">${read}</span>
        <span class="scale" aria-hidden="true" style=${styleMap({ '--bar': bar })}>${this.scale === 'diverging' ? texts.below : texts.less}<span class="bar"></span>${this.scale === 'diverging' ? texts.above : texts.more}
          ${missing ? html`<span class="gap"><i class="none"></i>${texts.noReading}</span>` : nothing}</span></div>
      <div class="sr">${this.#sheet(cells)}</div>`;
  }
}

define('neo-calendar-heat', NeoCalendarHeat);

declare global {
  interface HTMLElementTagNameMap { 'neo-calendar-heat': NeoCalendarHeat }
}
