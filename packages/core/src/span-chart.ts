import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setLabel, setRole } from './aria.js';
import { ticksFor } from './chart.js';
import { define } from './define.js';
import { clamp, format } from './format.js';
import { base, hiddenText } from './styles.js';

/** From where to where something went, and where it is now. */
export interface NeoSpan {
  name: string;
  low: number;
  high: number;
  value?: number;
}

/**
 * Compares ranges, for example the lowest and highest temperature of each room. The dot is the value now.
 *
 * @element neo-span-chart
 */
export class NeoSpanChart extends LitElement {
  static override styles = [base, hiddenText, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.5; }
    .all { display: grid; grid-template-columns: fit-content(40%) minmax(60px, 1fr) auto; column-gap: 18px; row-gap: 20px; align-items: center; }
    .row { display: grid; grid-template-columns: subgrid; grid-column: 1 / -1; align-items: center; }
    .name { font-weight: 500; overflow-wrap: anywhere; }
    b { font-weight: 700; font-variant-numeric: tabular-nums; text-align: end; }
    .track { position: relative; height: 16px; border-radius: 8px; box-shadow: var(--neo-sunk-1); }
    .span { position: absolute; top: 3px; bottom: 3px; inset-inline-start: calc(100% * var(--low)); width: max(10px, calc(100% * (var(--high) - var(--low)))); border-radius: 5px; background: var(--neo-edge); }
    .dot { position: absolute; top: 50%; inset-inline-start: calc(100% * var(--at)); width: 18px; height: 18px; margin: -9px; border: 2px solid var(--neo-ground); border-radius: 50%; background: var(--neo-accent); }
    .axis { grid-column: 2; display: flex; justify-content: space-between; color: var(--neo-muted); font-size: 14px; font-variant-numeric: tabular-nums; }
    @media (forced-colors: active) { .track { border: 1px solid CanvasText; } .span, .dot { forced-color-adjust: none; background: GrayText; } .dot { background: Highlight; } }
  `];

  /** What is compared. Read out, not shown. */
  @property() label = '';

  /** The rows: a list of { name, low, high, value }. As an attribute it is JSON. */
  @property({ type: Array }) spans: NeoSpan[] = [];

  /** The left end. Without it, the data decides. */
  @property({ type: Number }) min: number | undefined;

  /** The right end. Without it, the data decides. */
  @property({ type: Number }) max: number | undefined;

  /** Goes behind each value, for example "°". */
  @property() unit = '';

  /** How many decimals to show. Without it, up to two. */
  @property({ type: Number }) digits: number | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
  }

  protected override updated(): void { setLabel(this, this.label); }

  protected override render() {
    if (!this.spans.length) return nothing;
    const values = this.spans.flatMap((span) => [span.low, span.high, ...(span.value === undefined ? [] : [span.value])]);
    const ticks = ticksFor(Math.min(...values), Math.max(...values));
    const min = this.min ?? ticks[0]!;
    const max = this.max ?? ticks.at(-1)!;
    const part = (value: number) => String(max > min ? clamp((value - min) / (max - min), 0, 1) : 0);
    const say = (value: number) => format(this, value, this.unit, this.digits);
    return html`<div class="all" role="list">
      ${this.spans.map((span) => html`<div class="row" role="listitem">
        <span class="name">${span.name}</span>
        <div class="track" style=${styleMap({ '--low': part(span.low), '--high': part(span.high), '--at': part(span.value ?? 0) })}><span class="span"></span>${span.value === undefined ? nothing : html`<span class="dot"></span>`}<span class="sr">${say(span.low)} – ${say(span.high)}</span></div>
        <b>${span.value === undefined ? '' : say(span.value)}</b>
      </div>`)}
      <div class="axis" aria-hidden="true">${[min, (min + max) / 2, max].map((value) => html`<span>${format(this, value, this.unit)}</span>`)}</div>
    </div>`;
  }
}

define('neo-span-chart', NeoSpanChart);

declare global {
  interface HTMLElementTagNameMap { 'neo-span-chart': NeoSpanChart }
}
