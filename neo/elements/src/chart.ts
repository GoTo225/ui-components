import { LitElement, css, html, nothing, type CSSResultGroup, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setLabel, setRole } from './aria.js';
import { clamp, format } from './format.js';
import { base, glass, hiddenText, innerFocus } from './styles.js';
import { texts } from './texts.js';

/** One row of data. A missing value is null and leaves a gap. */
export interface NeoSeries {
  name: string;
  values: (number | null)[];
  /** Any CSS colour. Without it, the chart colours are used in their order. */
  color?: string;
}

/** There are six chart colours. More could not be told apart, so the rest is grey. */
export const seriesColor = (index: number, own?: string): string => own ?? (index < 6 ? `var(--neo-series-${index + 1})` : 'var(--neo-edge)');

/** An SVG path in a 100 by 100 box. A null starts a new piece. */
export function linePath(values: (number | null)[], [low, high]: [number, number]): string {
  let pen = 'M';
  let path = '';
  values.forEach((value, i) => {
    if (value === null) { pen = 'M'; return; }
    const x = values.length > 1 ? i / (values.length - 1) * 100 : 50;
    path += `${pen}${x.toFixed(2)} ${((high - value) / (high - low) * 100).toFixed(2)}`;
    // A point between two gaps would be invisible.
    if (pen === 'M' && values[i + 1] == null) path += 'h.01';
    pen = 'L';
  });
  return path;
}

/** Round numbers for an axis, about four steps. */
export function ticksFor(low: number, high: number): number[] {
  if (!(high > low)) high = low + 1;
  const rough = (high - low) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough * (1 - 1e-9))!;
  const first = Math.floor(low / step + 1e-9);
  const last = Math.ceil(high / step - 1e-9);
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
}

/** Base for everything with two axes: grid, tooltip and keys. */
export abstract class NeoPlot extends LitElement {
  static override styles: CSSResultGroup = [base, innerFocus, glass, hiddenText, css`
    :host { --axis: 38px; position: relative; display: block; min-width: 0; color: var(--neo-ink); font-size: 14px; line-height: 20px; }
    .legend { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
    .legend button {
      display: flex;
      align-items: center;
      gap: 9px;
      min-height: 44px;
      padding: 0 16px;
      border: 1px solid transparent;
      border-radius: 14px;
      background: var(--neo-ground);
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: var(--neo-raised-1);
      transition: box-shadow var(--neo-move) var(--neo-ease), color var(--neo-move);
    }
    .legend button[aria-pressed=false] { color: var(--neo-muted); text-decoration: line-through; box-shadow: none; border: 1px dashed var(--neo-edge); }
    .key { flex: none; width: 12px; height: 12px; border-radius: 4px; background: var(--c); }
    .legend [aria-pressed=false] .key { background: none; border: 2px solid var(--c); }
    .area { position: relative; height: var(--neo-chart-height, 250px); margin: 10px var(--end, 0px) 34px var(--axis); direction: ltr; }
    .plot { position: absolute; inset: 0; border-radius: 8px; cursor: crosshair; touch-action: pan-y; }
    .grid { position: absolute; left: 0; right: 0; height: 1px; background: var(--neo-shade); }
    .zero { background: var(--neo-edge); }
    .y, .x { position: absolute; color: var(--neo-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .y { right: calc(100% + 10px); transform: translateY(-50%); }
    .x { top: calc(100% + 8px); transform: translateX(-50%); }
    .tip {
      position: absolute;
      z-index: 2;
      top: -8px;
      width: max-content;
      min-width: 130px;
      max-width: min(260px, 100%);
      padding: 10px 16px;
      border-radius: 20px;
      font-size: 15px;
      line-height: 1.5;
      pointer-events: none;
      visibility: hidden;
      opacity: 0;
      transition: opacity var(--neo-close), visibility var(--neo-close);
    }
    .tip.show { visibility: visible; opacity: 1; }
    .tip div { display: flex; align-items: center; gap: 8px; }
    .tip b { margin-left: auto; padding-left: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .tip .key { width: 10px; height: 10px; }
    table { width: 100%; border-collapse: collapse; font-size: 15px; }
    th, td { height: 40px; padding: 0 12px 0 0; border-bottom: 1px solid var(--neo-shade); text-align: end; font-variant-numeric: tabular-nums; }
    th:first-child { text-align: start; }
    thead th { color: var(--neo-muted); }
    .scroll { overflow-x: auto; }
    @media (forced-colors: active) {
      .key { forced-color-adjust: none; }
      .legend button { border-color: ButtonText; }
      .grid { background: GrayText; }
    }
  `];

  /** What the chart shows. Read out, not shown. */
  @property() label = '';

  /** Goes behind each value, for example "kWh". */
  @property() unit = '';

  /** How many decimals to show. Without it, up to two. */
  @property({ type: Number }) digits: number | undefined;

  /** Shows the numbers as a table instead. */
  @property({ type: Boolean }) table = false;

  @state() protected active = -1;
  @state() protected width = 0;
  @state() protected height = 0;

  // In the next frame: changing the layout while the browser measures it makes it complain.
  #resize = new ResizeObserver(() => requestAnimationFrame(() => this.#measure()));

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
    this.#resize.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resize.disconnect();
  }

  #measure(): void {
    this.width = this.clientWidth;
    this.height = this.renderRoot.querySelector('.area')?.clientHeight ?? 0;
  }

  protected override updated(): void {
    setLabel(this, this.label);
    this.#placeTip();
  }

  protected say(value: number | null | undefined): string {
    return value == null ? texts.noValue : format(this, value, this.unit, this.digits);
  }

  /** How many places can be pointed at. */
  protected abstract get count(): number;
  /** Where place number i sits from left to right, from 0 to 1. */
  protected abstract position(i: number): number;
  /** Which place is meant by this point, both from 0 to 1. -1 is none. */
  protected abstract nearest(x: number, y: number): number;
  /** The words along the bottom. */
  protected abstract get below(): { at: number; text: string }[];
  protected abstract tipTitle(i: number): string | number;
  protected abstract tipRows(i: number): TemplateResult[];

  #point(event: PointerEvent): void {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    this.active = clamp(this.nearest((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height), -1, this.count - 1);
  }

  #leave(event: PointerEvent): void {
    // After a tap the tooltip stays, as there is no pointer to keep it open.
    if (event.pointerType !== 'touch') this.active = -1;
  }

  #key(event: KeyboardEvent): void {
    if (event.key === 'Escape') { this.active = -1; return; }
    const last = this.count - 1;
    const next = { ArrowRight: this.active + 1, ArrowLeft: this.active < 0 ? last : this.active - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.active = clamp(next, -1, last);
  }

  #placeTip(): void {
    const tip = this.renderRoot.querySelector<HTMLElement>('.tip');
    if (!tip || this.active < 0) return;
    const room = tip.parentElement!.clientWidth;
    const at = this.position(this.active) * room;
    const left = at + 18 + tip.offsetWidth <= room ? at + 18 : at - 18 - tip.offsetWidth;
    tip.style.left = `${clamp(left, 0, Math.max(0, room - tip.offsetWidth))}px`;
  }

  protected frame(ticks: number[], marks: unknown, extra: unknown = nothing, end = '0px') {
    const low = ticks[0]!;
    const high = ticks.at(-1)!;
    const i = this.active < this.count ? this.active : -1;
    const widest = Math.max(...ticks.map((tick) => format(this, tick).length)) * 8 + 14;
    return html`<div class="area" style=${styleMap({ '--end': end, '--axis': `${Math.max(38, widest)}px` })}>
      ${ticks.map((tick) => {
        const top = `${(high - tick) / (high - low) * 100}%`;
        return html`<span class="grid ${tick === 0 || (tick === low && low > 0) ? 'zero' : ''}" style=${styleMap({ top })}></span><span class="y" aria-hidden="true" style=${styleMap({ top })}>${format(this, tick)}</span>`;
      })}
      ${this.below.map(({ at, text }) => html`<span class="x" aria-hidden="true" style=${styleMap({ left: `${at * 100}%` })}>${text}</span>`)}
      <div class="plot" tabindex="0" role="group" aria-label=${this.label || texts.category}
        @pointermove=${this.#point} @pointerdown=${this.#point} @pointerleave=${this.#leave} @keydown=${this.#key} @blur=${() => { this.active = -1; }}>${marks}</div>
      ${extra}
      <div class="tip glass ${i >= 0 ? 'show' : ''}" role="status">${i >= 0 ? html`<strong>${this.tipTitle(i)}</strong>${this.tipRows(i)}` : nothing}</div>
    </div>`;
  }

  /** The numbers as a table: shown, or for screen readers only. */
  protected sheet(head: string[], rows: (string | number)[][]) {
    const table = html`<table>
      <thead><tr>${head.map((name) => html`<th scope="col">${name}</th>`)}</tr></thead>
      <tbody>${rows.map(([first, ...rest]) => html`<tr><th scope="row">${first}</th>${rest.map((cell) => html`<td>${cell}</td>`)}</tr>`)}</tbody>
    </table>`;
    return this.table ? html`<div class="scroll" tabindex="0" role="group" aria-label=${this.label || texts.category}>${table}</div>` : html`<div class="sr">${table}</div>`;
  }
}

/** Base for charts made of series: one value of each for every label. */
export abstract class NeoChart extends NeoPlot {
  /** The data: a list of { name, values }. As an attribute it is JSON. */
  @property({ type: Array }) series: NeoSeries[] = [];

  /** The names along the bottom, one for each value. As an attribute it is JSON. */
  @property({ type: Array }) labels: string[] = [];

  @state() protected hiddenNames: ReadonlySet<string> = new Set();

  /** The series with their fixed colours. Hiding one must not recolour the others. */
  protected get all(): (NeoSeries & { color: string; shown: boolean })[] {
    return this.series.map((one, i) => ({ ...one, color: seriesColor(i, one.color), shown: !this.hiddenNames.has(one.name) }));
  }

  protected get count(): number {
    return Math.max(0, this.labels.length, ...this.series.map((one) => one.values.length));
  }

  #toggle(name: string): void {
    const next = new Set(this.hiddenNames);
    // The last one stays: an empty chart helps nobody.
    if (!next.delete(name) && this.series.length - next.size > 1) next.add(name);
    this.hiddenNames = next;
  }

  protected legend() {
    if (this.series.length < 2) return nothing;
    return html`<div class="legend">${this.all.map((one) => html`<button type="button" aria-pressed=${String(one.shown)} style=${styleMap({ '--c': one.color })}
      @click=${() => this.#toggle(one.name)}><span class="key"></span>${one.name}</button>`)}</div>`;
  }

  protected get below(): { at: number; text: string }[] {
    // Every how many labels one fits.
    const room = Math.max(1, this.width - 38) / Math.max(1, this.count);
    const longest = Math.max(0, ...this.labels.map((label) => label.length)) * 8 + 12;
    const every = Math.max(1, Math.ceil(longest / room));
    return this.labels.map((text, n) => ({ at: this.position(n), text })).filter((_, n) => !(n % every));
  }

  protected tipTitle(i: number): string | number { return this.labels[i] ?? i + 1; }

  protected tipRows(i: number): TemplateResult[] {
    return this.all.filter((one) => one.shown).map((one) => html`<div style=${styleMap({ '--c': one.color })}>
      ${this.series.length > 1 ? html`<span class="key"></span>` : nothing}<span>${one.name}</span><b>${this.say(one.values[i])}</b></div>`);
  }

  protected numbers() {
    return this.sheet([texts.category, ...this.series.map((one) => one.name)], Array.from({ length: this.count }, (_, i) => [this.tipTitle(i), ...this.series.map((one) => this.say(one.values[i]))]));
  }
}
