import { css, html, type TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { NeoPlot, ticksFor } from './chart.js';
import { define } from './define.js';
import { format } from './format.js';
import { texts } from './texts.js';

export interface NeoPoint {
  x: number;
  y: number;
  /** What this point is, for example a date. */
  label?: string;
}

/**
 * Shows whether two things go together, with one dot for each pair. Set its height with --neo-chart-height.
 *
 * @element neo-scatter
 */
export class NeoScatter extends NeoPlot {
  static override styles = [NeoPlot.styles, css`
    .dot { position: absolute; width: 12px; height: 12px; margin: -6px; border: 2px solid var(--neo-ground); border-radius: 50%; background: var(--neo-series-1); transition: transform var(--neo-move) var(--neo-ease); }
    .dot.on { z-index: 1; transform: scale(1.6); }
    .title { color: var(--neo-muted); }
    .foot { margin-top: -4px; text-align: center; }
    @media (forced-colors: active) { .dot { forced-color-adjust: none; background: CanvasText; } }
  `];

  /** The dots: a list of { x, y, label }. As an attribute it is JSON. */
  @property({ type: Array }) points: NeoPoint[] = [];

  /** What goes from left to right. */
  @property({ attribute: 'x-label' }) xLabel = '';

  /** What goes up. */
  @property({ attribute: 'y-label' }) yLabel = '';

  /** Goes behind each value from left to right, for example "°". */
  @property({ attribute: 'x-unit' }) xUnit = '';

  /** From left to right, as the arrow keys go. */
  get #sorted(): NeoPoint[] { return [...this.points].sort((a, b) => a.x - b.x); }

  get #xTicks(): number[] {
    const xs = this.points.map((point) => point.x);
    return ticksFor(xs.length ? Math.min(...xs) : 0, xs.length ? Math.max(...xs) : 1);
  }

  get #yTicks(): number[] {
    const ys = this.points.map((point) => point.y);
    return ticksFor(ys.length ? Math.min(0, ...ys) : 0, ys.length ? Math.max(...ys) : 1);
  }

  #part(value: number, ticks: number[]): number { return (value - ticks[0]!) / (ticks.at(-1)! - ticks[0]!); }
  #sayX(value: number): string { return format(this, value, this.xUnit); }

  protected get count(): number { return this.points.length; }
  protected position(i: number): number { return this.#part(this.#sorted[i]?.x ?? 0, this.#xTicks); }

  protected nearest(x: number, y: number): number {
    const xs = this.#xTicks;
    const ys = this.#yTicks;
    const away = this.#sorted.map((point) => Math.hypot((this.#part(point.x, xs) - x) * this.width, (1 - this.#part(point.y, ys) - y) * (this.height || 250)));
    const closest = Math.min(...away);
    return closest < 48 ? away.indexOf(closest) : -1;
  }

  protected get below(): { at: number; text: string }[] {
    const ticks = this.#xTicks;
    return ticks.map((tick) => ({ at: this.#part(tick, ticks), text: this.#sayX(tick) }));
  }

  protected tipTitle(i: number): string { return this.#sorted[i]?.label ?? ''; }

  protected tipRows(i: number): TemplateResult[] {
    const point = this.#sorted[i]!;
    return [html`<div><span>${this.yLabel}</span><b>${this.say(point.y)}</b></div>`, html`<div><span>${this.xLabel}</span><b>${this.#sayX(point.x)}</b></div>`];
  }

  protected override render() {
    const points = this.#sorted;
    const named = points.some((point) => point.label);
    const sheet = this.sheet([...(named ? [texts.category] : []), this.xLabel, this.yLabel], points.map((point) => [...(named ? [point.label ?? ''] : []), this.#sayX(point.x), this.say(point.y)]));
    if (this.table) return sheet;
    const xs = this.#xTicks;
    const ys = this.#yTicks;
    const marks = points.map((point, i) => html`<span class="dot ${i === this.active ? 'on' : ''}" style=${styleMap({ left: `${this.#part(point.x, xs) * 100}%`, top: `${(1 - this.#part(point.y, ys)) * 100}%` })}></span>`);
    return html`<div class="title" aria-hidden="true">${this.yLabel}</div>${this.frame(ys, marks, undefined, '16px')}<div class="title foot" aria-hidden="true">${this.xLabel}</div>${sheet}`;
  }
}

define('neo-scatter', NeoScatter);

declare global {
  interface HTMLElementTagNameMap { 'neo-scatter': NeoScatter }
}
