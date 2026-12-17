import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setLabel, setRole } from './aria.js';
import { define } from './define.js';
import { clamp, format } from './format.js';
import { base, hiddenText, innerFocus } from './styles.js';
import { texts } from './texts.js';

/**
 * Shows when or where there is much of something: the stronger the colour, the more.
 * For a calendar, use one row for each weekday and one column for each week.
 *
 * @element neo-heatmap
 */
export class NeoHeatmap extends LitElement {
  static override styles = [base, innerFocus, hiddenText, css`
    :host { position: relative; display: block; min-width: 0; color: var(--neo-muted); font-size: 14px; line-height: 20px; }
    .grid { display: grid; grid-template-columns: auto minmax(0, 1fr); }
    .rows { display: grid; gap: 3px; padding-inline-end: 14px; }
    .rows:empty { padding: 0; }
    .rows span { display: flex; align-items: center; height: var(--neo-cell-height, 28px); }
    .cells { grid-column: 2; display: grid; gap: 3px; border-radius: 8px; cursor: crosshair; touch-action: pan-y; }
    .cells i { min-width: 0; height: var(--neo-cell-height, 28px); border-radius: 5px; background: var(--c); }
    .cells .none { background: none; border: 1px dashed var(--neo-shade); }
    .cells .on { outline: 2px solid var(--neo-ink); outline-offset: 1px; }
    .columns { grid-column: 2; position: relative; height: 20px; margin-top: 8px; }
    .columns span { position: absolute; white-space: nowrap; transform: translateX(-50%); }
    :host(:dir(rtl)) .columns span { transform: translateX(50%); }
    .foot { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; margin-top: 14px; }
    .read { color: var(--neo-ink); font-size: 15px; font-weight: 600; }
    .scale { display: flex; align-items: center; gap: 8px; margin-inline-start: auto; font-variant-numeric: tabular-nums; }
    .scale i { width: 110px; height: 10px; border-radius: 5px; background: linear-gradient(to right, color-mix(in srgb, var(--neo-series-1) 15%, var(--neo-ground)), var(--neo-series-1)); }
    :host(:dir(rtl)) .scale i { transform: scaleX(-1); }
    @media (forced-colors: active) { .cells i, .scale i { forced-color-adjust: none; } }
  `];

  /** What it shows. Read out, not shown. */
  @property() label = '';

  /** The names of the rows. As an attribute it is JSON. */
  @property({ type: Array }) rows: string[] = [];

  /** The names of the columns. As an attribute it is JSON. */
  @property({ type: Array }) columns: string[] = [];

  /** The numbers, one list for each row. null is no value. As an attribute it is JSON. */
  @property({ type: Array }) values: (number | null)[][] = [];

  /** Goes behind each value, for example "kWh". */
  @property() unit = '';

  /** How many decimals to show. Without it, up to two. */
  @property({ type: Number }) digits: number | undefined;

  /** The sentence below. Pointing at a cell replaces it with that cell. */
  @property() note = '';

  @state() private active: [row: number, column: number] | null = null;
  @state() private width = 0;

  // In the next frame: changing the layout while the browser measures it makes it complain.
  #resize = new ResizeObserver(() => requestAnimationFrame(() => { this.width = this.clientWidth; }));

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
    this.#resize.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resize.disconnect();
  }

  protected override updated(): void { setLabel(this, this.label); }

  get #size(): [rows: number, columns: number] {
    return [this.values.length, Math.max(1, ...this.values.map((row) => row.length))];
  }

  #point(event: PointerEvent): void {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const [rows, columns] = this.#size;
    if (!rows) return;
    const part = (event.clientX - box.left) / box.width;
    const across = getComputedStyle(this).direction === 'rtl' ? 1 - part : part;
    this.active = [
      clamp(Math.floor((event.clientY - box.top) / box.height * rows), 0, rows - 1),
      clamp(Math.floor(across * columns), 0, columns - 1),
    ];
  }

  #key(event: KeyboardEvent): void {
    if (event.key === 'Escape') { this.active = null; return; }
    const side = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const by = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -side], ArrowRight: [0, side] }[event.key];
    const [rows, columns] = this.#size;
    if (!by || !rows) return;
    event.preventDefault();
    this.active = this.active ? [clamp(this.active[0] + by[0]!, 0, rows - 1), clamp(this.active[1] + by[1]!, 0, columns - 1)] : [0, 0];
  }

  #say(row: number, column: number): string {
    const value = this.values[row]?.[column];
    return value == null ? texts.noValue : format(this, value, this.unit, this.digits);
  }

  protected override render() {
    const known = this.values.flat().filter((value) => value !== null);
    const low = Math.min(0, ...known);
    const high = Math.max(low + 1e-9, ...known);
    const [rows, columns] = this.#size;
    const longest = Math.max(0, ...this.columns.map((name) => name.length)) * 8 + 12;
    const every = Math.max(1, Math.ceil(longest / (Math.max(1, this.width - 50) / columns)));
    const at = this.active;
    const read = at ? `${[this.rows[at[0]], this.columns[at[1]]].filter(Boolean).join(', ')}: ${this.#say(...at)}` : this.note;
    return html`
      <div class="grid">
        <div class="rows" aria-hidden="true">${this.rows.map((name) => html`<span>${name}</span>`)}</div>
        <div class="cells" tabindex="0" role="group" aria-label=${this.label || texts.category} style=${styleMap({ 'grid-template-columns': `repeat(${columns}, minmax(0, 1fr))` })}
          @pointermove=${this.#point} @pointerdown=${this.#point} @keydown=${this.#key} @blur=${() => { this.active = null; }}
          @pointerleave=${(event: PointerEvent) => { if (event.pointerType !== 'touch') this.active = null; }}>
          ${Array.from({ length: rows * columns }, (_, i) => {
            const row = Math.floor(i / columns);
            const value = this.values[row]?.[i % columns];
            const on = at && at[0] === row && at[1] === i % columns;
            if (value == null) return html`<i class="none ${on ? 'on' : ''}"></i>`;
            const strength = (15 + (value - low) / (high - low) * 85).toFixed(1);
            return html`<i class=${on ? 'on' : ''} style=${styleMap({ '--c': `color-mix(in srgb, var(--neo-series-1) ${strength}%, var(--neo-ground))` })}></i>`;
          })}
        </div>
        ${this.columns.length ? html`<div class="columns" aria-hidden="true">${this.columns.map((name, i) => i % every ? nothing : html`<span style=${styleMap({ 'inset-inline-start': `${(i + .5) / columns * 100}%` })}>${name}</span>`)}</div>` : nothing}
      </div>
      <div class="foot"><span class="read" role="status">${read}</span>
        <span class="scale" aria-hidden="true">${format(this, low)}<i></i>${format(this, high, this.unit, this.digits)}</span></div>
      <div class="sr"><table>
        <thead><tr><th scope="col">${texts.category}</th>${Array.from({ length: columns }, (_, i) => html`<th scope="col">${this.columns[i] ?? i + 1}</th>`)}</tr></thead>
        <tbody>${this.values.map((list, row) => html`<tr><th scope="row">${this.rows[row] ?? row + 1}</th>${list.map((_, column) => html`<td>${this.#say(row, column)}</td>`)}</tr>`)}</tbody>
      </table></div>`;
  }
}

define('neo-heatmap', NeoHeatmap);

declare global {
  interface HTMLElementTagNameMap { 'neo-heatmap': NeoHeatmap }
}
