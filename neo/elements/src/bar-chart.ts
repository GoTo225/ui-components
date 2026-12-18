import { css, html, nothing, type TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { NeoChart, ticksFor } from './chart.js';
import { define } from './define.js';
import { texts } from './texts.js';

interface Bar {
  /** Which label it belongs to. */
  group: number;
  /** Where it starts within its group and how wide it is there, from 0 to 1. */
  x: number;
  width: number;
  from: number;
  to: number;
  color: string;
  /** Whether its outer end is round. */
  end: boolean;
}

/**
 * Compares amounts. Several series are stacked, or stand side by side.
 * Set its height with --neo-chart-height.
 *
 * @element neo-bar-chart
 */
export class NeoBarChart extends NeoChart {
  static override styles = [NeoChart.styles, css`
    .bar { position: absolute; transition: top var(--neo-open) var(--neo-ease), height var(--neo-open) var(--neo-ease); }
    .band { position: absolute; top: 0; bottom: 0; border-radius: 8px; background: var(--neo-shade); opacity: .4; }
    @media (forced-colors: active) { .bar { forced-color-adjust: none; } }
  `];

  /** What to do with several series. */
  @property() layout: 'stacked' | 'grouped' = 'stacked';

  protected position(i: number): number { return (i + .5) / Math.max(1, this.count); }
  protected nearest(part: number): number { return Math.floor(part * this.count); }

  #bars(): Bar[] {
    const shown = this.all.filter((one) => one.shown);
    const grouped = this.layout === 'grouped';
    const bars: Bar[] = [];
    for (let group = 0; group < this.count; group++) {
      // Values below zero are stacked downwards.
      const ends: { up?: Bar; down?: Bar } = {};
      shown.forEach((one, n) => {
        const value = one.values[group];
        if (!value) return;
        const side = value > 0 ? 'up' : 'down';
        const from = grouped ? 0 : ends[side]?.to ?? 0;
        const bar: Bar = { group, x: grouped ? n / shown.length : 0, width: grouped ? 1 / shown.length : 1, from, to: from + value, color: one.color, end: grouped };
        ends[side] = bar;
        bars.push(bar);
      });
      if (ends.up) ends.up.end = true;
      if (ends.down) ends.down.end = true;
    }
    return bars;
  }

  protected override tipRows(i: number): TemplateResult[] {
    const rows = super.tipRows(i);
    const shown = this.all.filter((one) => one.shown);
    if (shown.length < 2 || this.layout === 'grouped') return rows;
    const sum = shown.reduce((all, one) => all + (one.values[i] ?? 0), 0);
    return [...rows, html`<div><span>${texts.total}</span><b>${this.say(Number(sum.toPrecision(12)))}</b></div>`];
  }

  protected override render() {
    if (this.table) return this.numbers();
    const bars = this.#bars();
    const ticks = ticksFor(Math.min(0, ...bars.map((bar) => bar.to)), Math.max(0, ...bars.map((bar) => bar.to)));
    const low = ticks[0]!;
    const high = ticks.at(-1)!;
    const share = 100 / Math.max(1, this.count);
    const marks = html`
      ${this.active >= 0 ? html`<span class="band" style=${styleMap({ left: `${this.active * share}%`, width: `${share}%` })}></span>` : nothing}
      ${bars.map((bar) => {
        // All bars of a group take 62 % of its room, but none gets wider than 34 px.
        const wide = `min(${share * .62}%, ${34 / bar.width}px)`;
        const up = bar.to > bar.from;
        return html`<span class="bar" style=${styleMap({
          left: `calc(${(bar.group + .5) * share}% + ${wide} * ${bar.x - .5})`,
          width: bar.width < 1 ? `max(1px, calc(${wide} * ${bar.width} - 2px))` : wide,
          top: `${(high - Math.max(bar.from, bar.to)) / (high - low) * 100}%`,
          height: `max(1px, calc(${Math.abs(bar.to - bar.from) / (high - low) * 100}% - 2px))`,
          background: bar.color,
          'border-radius': !bar.end ? '0' : up ? '4px 4px 0 0' : '0 0 4px 4px',
        })}></span>`;
      })}`;
    return html`${this.legend()}${this.frame(ticks, marks)}${this.numbers()}`;
  }
}

define('neo-bar-chart', NeoBarChart);

declare global {
  interface HTMLElementTagNameMap { 'neo-bar-chart': NeoBarChart }
}
