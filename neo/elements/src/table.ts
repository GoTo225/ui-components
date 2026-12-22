import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import './icon.js';
import { base, hiddenText, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/** One row of a table: a value for each column key. */
export type NeoRow = Record<string, unknown>;

/** How a status value looks: filled with the accent, sunk and quiet, or outlined in red. */
export type NeoTone = 'accent' | 'quiet' | 'danger';

/** One column of a table. */
export interface NeoColumn {
  /** Which value of the row it shows. */
  key: string;
  /** Its heading. */
  label: string;
  /** Numbers: to the end of the cell, every digit the same width, sorted as numbers. */
  numeric?: boolean;
  /** Its heading sorts the rows. */
  sortable?: boolean;
  /** Turns values into pills, for a status: each value and how it looks, such as { Offline: 'danger' }. */
  tones?: Record<string, NeoTone>;
  /** Text after a number, such as " %" or "°". */
  unit?: string;
  /** A CSS width, such as "30%". */
  width?: string;
}

/** Which column sorts the rows, and which way. */
export interface NeoSortDetail { key: string; direction: 'ascending' | 'descending' }

const sorter = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

/**
 * Rows of the same things side by side, such as devices with their room, battery and status.
 * The first column names each row. Headings can sort, and rows can be selected.
 * Where it is narrow, as on a phone, each row becomes a card of its own, and the sortable headings a row of buttons above.
 *
 * @element neo-table
 * @fires {CustomEvent<NeoSortDetail>} neo-sort - A heading was pressed to sort. Cancel it to keep the order, for example to sort on the server.
 * @fires {Event} change - The user selected or unselected rows
 */
export class NeoTable extends LitElement {
  static override styles = [base, innerFocus, hiddenText, css`
    :host { display: block; min-width: 0; container-type: inline-size; color: var(--neo-ink); font-size: 16px; line-height: 1.4; }
    .card { padding: 10px 28px; border-radius: 30px; box-shadow: var(--neo-raised-2); }
    :host([flat]) .card { padding: 0; box-shadow: none; }
    .scroll { max-height: var(--neo-table-height, none); overflow: auto; overscroll-behavior-x: contain; scrollbar-width: thin; }
    table { width: 100%; border-collapse: separate; border-spacing: 0; }
    th, td { height: 58px; padding: 0 12px 0 0; text-align: start; border-bottom: 1px solid var(--neo-shade); }
    th:last-child, td:last-child { padding-inline-end: 0; }
    tbody tr:last-child > * { border-bottom: 0; }
    thead th { position: sticky; top: 0; z-index: 1; height: 48px; background: var(--neo-ground); color: var(--neo-muted); font-size: 15px; font-weight: 700; white-space: nowrap; }
    tbody th { font-weight: 700; }
    .num { text-align: end; font-variant-numeric: tabular-nums; padding-inline-end: 36px; }
    .sort { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; margin-inline-start: -10px; padding: 0 10px; border: 0; border-radius: 14px; background: none; font-weight: 700; cursor: pointer; transition: box-shadow var(--neo-move) var(--neo-ease), color var(--neo-close); }
    .num .sort { margin-inline: 0 -10px; flex-direction: row-reverse; }
    @media (hover: hover) { .sort:hover { box-shadow: var(--neo-raised-1); } }
    .sort:active { box-shadow: var(--neo-sunk-1); }
    [aria-sort] .sort { color: var(--neo-ink); }
    .sort neo-icon { width: 16px; height: 16px; opacity: 0; transition: transform var(--neo-move) var(--neo-ease), opacity var(--neo-close); }
    [aria-sort] .sort neo-icon { opacity: 1; }
    [aria-sort=descending] .sort neo-icon { transform: rotate(180deg); }
    .pick { width: 52px; }
    .pill { display: inline-block; padding: 5px 13px; border-radius: 12px; font-size: 14px; font-weight: 700; white-space: nowrap; }
    .pill.accent { background: var(--neo-accent); color: var(--neo-on-accent); }
    .pill.quiet { box-shadow: var(--neo-sunk-1); }
    .pill.danger { border: 1px solid currentColor; color: var(--neo-danger); }
    tbody tr { transition: background-color var(--neo-close); }
    tbody tr.on { background: color-mix(in srgb, var(--neo-accent) 10%, transparent); }
    .empty { height: 96px; color: var(--neo-muted); text-align: center; }
    input[type=checkbox] {
      appearance: none;
      display: grid;
      place-items: center;
      width: 28px;
      height: 28px;
      margin: 0;
      border: 1px solid var(--neo-edge);
      border-radius: 9px;
      background: var(--neo-ground);
      box-shadow: var(--neo-sunk-1);
      cursor: pointer;
      transition: background-color var(--neo-press), box-shadow var(--neo-move);
    }
    /* A bigger place to press than the box itself. */
    label.hit { display: grid; place-items: center; width: 44px; height: 44px; margin-inline-start: -8px; cursor: pointer; }
    input[type=checkbox]::after { content: ''; width: 12px; height: 7px; border: solid var(--neo-on-accent); border-width: 0 0 3px 3px; transform: translateY(-2px) rotate(-45deg) scale(0); transition: transform var(--neo-move) var(--neo-pop); }
    input[type=checkbox]:checked, input[type=checkbox]:indeterminate { border-color: var(--neo-accent); background: var(--neo-accent); box-shadow: none; }
    input[type=checkbox]:checked::after { transform: translateY(-2px) rotate(-45deg); }
    input[type=checkbox]:indeterminate::after { height: 0; border-width: 0 0 3px; transform: none; }
    input[type=checkbox]:focus-visible { outline: 3px solid var(--neo-accent); outline-offset: 3px; }

    /* Narrow: a card for each row. The roles on the elements keep it a table for screen readers. */
    @container (max-width: 560px) {
      .card { padding: 6px 18px; }
      table, tbody, tr, th, td { display: block; }
      thead { display: block; }
      thead tr { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px 0; border-bottom: 1px solid var(--neo-shade); }
      thead th { position: static; width: auto !important; height: auto; padding: 0; border: 0; background: none; }
      thead th:not(.can) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      thead .sort { margin: 0; box-shadow: var(--neo-raised-1); }
      thead .sort:active, thead [aria-sort] .sort { box-shadow: var(--neo-sunk-1); color: var(--neo-accent); }
      thead .num .sort { flex-direction: row; }
      tbody tr { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 12px; padding: 14px 0; border-bottom: 1px solid var(--neo-shade); }
      tbody tr:last-child { border-bottom: 0; }
      tbody tr > * { height: auto; padding: 0; border: 0; }
      tbody th { grid-column: 1 / -1; font-size: 17px; }
      tbody tr.selectable > th { padding-inline-end: 44px; }
      tbody td.pick { position: absolute; top: 6px; inset-inline-end: -8px; width: auto; }
      tbody td[data-label] { display: flex; grid-column: 1 / -1; align-items: center; justify-content: space-between; gap: 12px; min-height: 32px; }
      tbody td[data-label]::before { content: attr(data-label); color: var(--neo-muted); font-size: 15px; }
      tbody td[data-label] > .value { text-align: end; }
      .num { padding: 0; }
      .empty { display: block; padding: 24px 0; }
    }
    @media (forced-colors: active) {
      .card { border: 1px solid CanvasText; }
      .pill.accent { border: 1px solid CanvasText; }
      input[type=checkbox]:checked, input[type=checkbox]:indeterminate { forced-color-adjust: none; background: Highlight; }
    }
  `];

  /** The columns, in order. The first one names each row. */
  @property({ type: Array }) columns: NeoColumn[] = [];

  /** The rows. As an attribute it is JSON. */
  @property({ type: Array }) rows: NeoRow[] = [];

  /** Which value tells rows apart, for selection. */
  @property({ attribute: 'row-key' }) rowKey = 'id';

  /** The column the rows are sorted by. */
  @property({ attribute: 'sort-key' }) sortKey = '';

  /** Which way the rows are sorted. */
  @property({ attribute: 'sort-direction' }) sortDirection: 'ascending' | 'descending' = 'ascending';

  /** The rows come sorted already, for example from a server: a heading only says how. */
  @property({ type: Boolean }) manual = false;

  /** Rows can be selected, with a box in front of each. */
  @property({ type: Boolean, reflect: true }) selectable = false;

  /** The keys of the selected rows. */
  @property({ type: Array }) selected: string[] = [];

  /** Without its own raised card, for use inside one. */
  @property({ type: Boolean, reflect: true }) flat = false;

  /** Name for screen readers. */
  @property() label = '';

  /** What it says when there are no rows. */
  @property() empty = '';

  #key(row: NeoRow, i: number): string {
    const key = row[this.rowKey];
    return key == null ? String(i) : String(key);
  }

  /** The rows in the order they are shown. */
  get shown(): NeoRow[] {
    const column = this.columns.find((one) => one.key === this.sortKey);
    if (!column || this.manual) return this.rows;
    const way = this.sortDirection === 'descending' ? -1 : 1;
    return [...this.rows].sort((a, b) => {
      const x = a[column.key], y = b[column.key];
      if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
      return way * (typeof x === 'number' && typeof y === 'number' ? x - y : sorter.compare(String(x), String(y)));
    });
  }

  #sort(key: string): void {
    const direction = this.sortKey === key && this.sortDirection === 'ascending' ? 'descending' : 'ascending';
    const go = this.dispatchEvent(new CustomEvent<NeoSortDetail>('neo-sort', { detail: { key, direction }, bubbles: true, cancelable: true }));
    if (!go) return;
    this.sortKey = key;
    this.sortDirection = direction;
  }

  #select(keys: string[]): void {
    this.selected = keys;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #text(column: NeoColumn, value: unknown): string {
    if (value == null || value === '') return '';
    const text = typeof value === 'number' ? value.toLocaleString() : String(value);
    return column.unit ? `${text}${column.unit}` : text;
  }

  #cell(column: NeoColumn, row: NeoRow) {
    const value = row[column.key];
    const text = this.#text(column, value);
    const tone = column.tones?.[String(value)];
    return tone ? html`<span class="pill ${tone}">${text}</span>` : text;
  }

  protected override render() {
    const { columns } = this;
    const rows = this.shown;
    const keys = rows.map((row) => this.#key(row, this.rows.indexOf(row)));
    const chosen = keys.filter((key) => this.selected.includes(key));
    const all = keys.length > 0 && chosen.length === keys.length;
    const [first, ...rest] = columns;
    if (!first) return nothing;
    const head = (column: NeoColumn) => {
      const sorted = this.sortKey === column.key ? this.sortDirection : undefined;
      return html`<th role="columnheader" scope="col" class="${column.numeric ? 'num' : ''} ${column.sortable ? 'can' : ''}" style=${column.width ? `width: ${column.width}` : nothing} aria-sort=${sorted ?? nothing}>${column.sortable
        ? html`<button type="button" class="sort" @click=${() => this.#sort(column.key)}>${column.label}<neo-icon name="up"></neo-icon></button>`
        : column.label}</th>`;
    };
    return html`<div class="card"><div class="scroll">
      <table role="table" aria-label=${this.label || nothing}>
        <thead role="rowgroup"><tr role="row">
          ${this.selectable ? html`<th role="columnheader" scope="col" class="pick can"><label class="hit"><input type="checkbox" aria-label=${texts.selectAll} .checked=${all} .indeterminate=${chosen.length > 0 && !all} ?disabled=${!keys.length}
            @change=${() => this.#select(all ? this.selected.filter((key) => !keys.includes(key)) : [...new Set([...this.selected, ...keys])])}></label></th>` : nothing}
          ${columns.map(head)}
        </tr></thead>
        <tbody role="rowgroup">${rows.length ? rows.map((row, i) => {
          const key = keys[i]!;
          const on = this.selected.includes(key);
          const name = this.#text(first, row[first.key]);
          return html`<tr role="row" class="${on ? 'on' : ''} ${this.selectable ? 'selectable' : ''}">
            ${this.selectable ? html`<td role="cell" class="pick"><label class="hit"><input type="checkbox" aria-label=${fill(texts.selectRow, { label: name })} .checked=${on}
              @change=${() => this.#select(on ? this.selected.filter((one) => one !== key) : [...this.selected, key])}></label></td>` : nothing}
            <th role="rowheader" scope="row" class=${first.numeric ? 'num' : ''}>${this.#cell(first, row)}</th>
            ${rest.map((column) => html`<td role="cell" class=${column.numeric ? 'num' : ''} data-label=${column.label}><span class="value">${this.#cell(column, row)}</span></td>`)}
          </tr>`;
        }) : html`<tr role="row"><td role="cell" class="empty" colspan=${columns.length + (this.selectable ? 1 : 0)}>${this.empty || texts.empty}</td></tr>`}</tbody>
      </table>
    </div></div>`;
  }
}

define('neo-table', NeoTable);

declare global {
  interface HTMLElementTagNameMap { 'neo-table': NeoTable }
}
