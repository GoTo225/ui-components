import { css, html, nothing, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { NeoChart, linePath, ticksFor } from './chart.js';
import { define } from './define.js';
import { clamp } from './format.js';
import { texts } from './texts.js';

/**
 * Shows how something changes over time. Set its height with --neo-chart-height.
 *
 * @element neo-line-chart
 */
export class NeoLineChart extends NeoChart {
  static override styles = [NeoChart.styles, css`
    svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    path { fill: none; stroke: var(--c); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    .above { stroke: var(--neo-danger); stroke-width: 3; }
    .dot { position: absolute; width: 12px; height: 12px; margin: -6px; border: 2px solid var(--neo-ground); border-radius: 50%; background: var(--c); }
    .cross { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--neo-edge); }
    .limit { position: absolute; left: 0; right: 0; border-top: 2px dashed var(--neo-ink); pointer-events: none; }
    .limit span { position: absolute; right: 0; bottom: 4px; }
    .name { position: absolute; left: calc(100% + 12px); transform: translateY(-50%); font-weight: 600; white-space: nowrap; }
    @media (forced-colors: active) { path, .dot { forced-color-adjust: none; } }
  `];

  /** The lowest value on the axis. Without it, the data decides. */
  @property({ type: Number }) min: number | undefined;

  /** The highest value on the axis. Without it, the data decides. */
  @property({ type: Number }) max: number | undefined;

  /** Draws a dashed line here. What is above it turns red. */
  @property({ type: Number }) limit: number | undefined;

  protected position(i: number): number { return this.count > 1 ? i / (this.count - 1) : .5; }
  protected nearest(part: number): number { return Math.round(part * (this.count - 1)); }

  protected override render() {
    if (this.table) return this.numbers();
    const all = this.all;
    const shown = all.filter((one) => one.shown);
    const values = shown.flatMap((one) => one.values).filter((value) => value !== null);
    const known = values.length ? values : [0];
    const limits = this.limit === undefined ? [] : [this.limit];
    const ticks = ticksFor(this.min ?? Math.min(...known, ...limits), this.max ?? Math.max(...known, ...limits));
    const low = ticks[0]!;
    const high = ticks.at(-1)!;
    const top = (value: number) => (high - value) / (high - low) * 100;
    const n = this.count;
    // Shorter series are filled up, so that every value stays above its own label.
    const full = (list: (number | null)[]) => Array.from({ length: n }, (_, i) => list[i] ?? null);
    const lastOf = (list: (number | null)[]) => list[n - 1] ?? null;

    // Names at the end of the lines if they have room there, otherwise a legend.
    const longest = Math.max(0, ...all.map((one) => one.name.length)) * 8 + 16;
    const ends = all.map((one) => lastOf(one.values)).filter((value) => value !== null).map((value) => top(value) / 100 * (this.height || 250)).sort((a, b) => a - b);
    const apart = ends.length === all.length && ends.every((y, i) => !i || y - ends[i - 1]! >= 20);
    const direct = all.length > 1 && all.length <= 4 && apart && !this.hiddenNames.size && this.width >= 360 && longest < this.width * .3;

    const cut = this.limit === undefined ? 0 : clamp(top(this.limit), 0, 100);
    const marks = html`
      ${this.active >= 0 ? html`<span class="cross" style=${styleMap({ left: `${this.position(this.active) * 100}%` })}></span>` : nothing}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${this.limit === undefined ? nothing : svg`
          <clipPath id="above"><rect x="-5" y="-20" width="110" height=${cut + 20}></rect></clipPath>
          <clipPath id="below"><rect x="-5" y=${cut} width="110" height=${120 - cut}></rect></clipPath>`}
        ${shown.map((one) => {
          const d = linePath(full(one.values), [low, high]);
          const color = styleMap({ '--c': one.color });
          return this.limit === undefined
            ? svg`<path d=${d} style=${color}></path>`
            : svg`<g clip-path="url(#below)"><path d=${d} style=${color}></path></g><g clip-path="url(#above)"><path class="above" d=${d}></path></g>`;
        })}
      </svg>
      ${shown.map((one) => {
        const i = this.active >= 0 ? this.active : n - 1;
        const value = one.values[i];
        return value == null ? nothing : html`<span class="dot" style=${styleMap({
          '--c': this.limit !== undefined && value > this.limit ? 'var(--neo-danger)' : one.color,
          left: `${this.position(i) * 100}%`,
          top: `${top(value)}%`,
        })}></span>`;
      })}`;
    const extra = html`
      ${this.limit === undefined ? nothing : html`<div class="limit" style=${styleMap({ top: `calc(${cut}% - 1px)` })}><span>${texts.limit} ${this.say(this.limit)}</span></div>`}
      ${direct ? all.map((one) => html`<span class="name" aria-hidden="true" style=${styleMap({ top: `${top(lastOf(one.values)!)}%` })}>${one.name}</span>`) : nothing}`;
    return html`${direct ? nothing : this.legend()}${this.frame(ticks, marks, extra, direct ? `${longest}px` : '14px')}${this.numbers()}`;
  }
}

define('neo-line-chart', NeoLineChart);

declare global {
  interface HTMLElementTagNameMap { 'neo-line-chart': NeoLineChart }
}
