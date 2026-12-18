import { LitElement, css, html, nothing, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setLabel, setRole } from './aria.js';
import { linePath, type NeoSeries } from './chart.js';
import { define } from './define.js';
import { format } from './format.js';
import { base } from './styles.js';

/**
 * Many small line charts on one scale, so that they can be compared. Better than one chart with many lines.
 *
 * @element neo-multiples
 */
export class NeoMultiples extends LitElement {
  static override styles = [base, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 15px; line-height: 1.4; }
    .all { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 150px), 1fr)); gap: 16px; }
    .one { min-width: 0; padding: 12px; border-radius: 18px; box-shadow: var(--neo-raised-1); }
    .head { display: flex; justify-content: space-between; gap: 8px; font-weight: 600; }
    .head span { min-width: 0; overflow-wrap: anywhere; }
    .head b { font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .plot { position: relative; height: 64px; margin-top: 10px; direction: ltr; }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    path { fill: none; stroke: var(--c); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    .mark { position: absolute; left: 0; right: 0; height: 1px; background: var(--neo-edge); opacity: .6; }
    @media (forced-colors: active) { .one { border: 1px solid CanvasText; } path { stroke: CanvasText; } .mark { background: GrayText; } }
  `];

  /** What is compared. Read out, not shown. */
  @property() label = '';

  /** The data: a list of { name, values }, one chart for each. As an attribute it is JSON. */
  @property({ type: Array }) series: NeoSeries[] = [];

  /** Goes behind each value, for example "°". */
  @property() unit = '';

  /** How many decimals to show. Without it, up to two. */
  @property({ type: Number }) digits: number | undefined;

  /** Draws a line at this value in all of them, to compare against. */
  @property({ type: Number }) mark: number | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'list');
  }

  protected override updated(): void { setLabel(this, this.label); }

  protected override render() {
    const known = (values: (number | null)[]) => values.filter((value) => value !== null);
    const all = [...this.series.flatMap((one) => known(one.values)), ...(this.mark === undefined ? [] : [this.mark])];
    if (!all.length) return nothing;
    const low = Math.min(...all);
    const high = Math.max(...all);
    const range: [number, number] = high > low ? [low, high] : [low - 1, high + 1];
    const say = (value: number) => format(this, value, this.unit, this.digits);
    return html`<div class="all" role="presentation">${this.series.map((one) => {
      const values = known(one.values);
      return html`<div class="one" role="listitem" style=${styleMap({ '--c': one.color ?? 'var(--neo-accent)' })}>
        <div class="head"><span>${one.name}</span> <b>${values.length ? say(values.at(-1)!) : '–'}</b></div>
        <div class="plot" role="img" aria-label=${values.length ? `${say(Math.min(...values))} – ${say(Math.max(...values))}` : '–'}>
          ${this.mark === undefined ? nothing : html`<span class="mark" style=${styleMap({ top: `${(range[1] - this.mark) / (range[1] - range[0]) * 100}%` })}></span>`}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${svg`<path d=${linePath(one.values, range)}></path>`}</svg>
        </div>
      </div>`;
    })}</div>`;
  }
}

define('neo-multiples', NeoMultiples);

declare global {
  interface HTMLElementTagNameMap { 'neo-multiples': NeoMultiples }
}
