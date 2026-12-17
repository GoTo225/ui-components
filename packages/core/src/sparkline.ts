import { LitElement, css, html, nothing, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setLabel, setRole } from './aria.js';
import { linePath } from './chart.js';
import { define } from './define.js';
import { format } from './format.js';
import { base } from './styles.js';

/**
 * A chart the size of a word. It shows the shape of the data, so give the numbers elsewhere.
 *
 * @element neo-sparkline
 */
export class NeoSparkline extends LitElement {
  static override styles = [base, css`
    :host { display: block; height: 40px; min-width: 0; color: var(--neo-accent); }
    .plot { position: relative; height: 100%; }
    .line { padding: 6px; }
    .in { position: relative; height: 100%; }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    path { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    .dot { position: absolute; width: 12px; height: 12px; margin: -6px; border: 2px solid var(--neo-ground); border-radius: 50%; background: currentColor; }
    .bars { display: flex; gap: 2px; align-items: flex-end; }
    .bars span { flex: 1 1 0; min-width: 1px; max-width: 48px; min-height: 2px; border-radius: 3px; background: currentColor; transition: height var(--neo-open) var(--neo-ease); }
    .goals span { align-self: flex-start; height: calc(50% - 1px); }
    .goals .no { align-self: flex-end; border: 2px solid var(--neo-danger); background: none; }
    @media (forced-colors: active) { .bars span, .dot { forced-color-adjust: none; background: CanvasText; } }
  `];

  /** The numbers, oldest first. null leaves a gap. As an attribute it is JSON. */
  @property({ type: Array }) values: (number | null)[] = [];

  /** How to draw them. "goal" shows everything above 0 as met and the rest as missed. */
  @property() type: 'line' | 'bar' | 'goal' = 'line';

  /** Read out instead of the picture. Without it, the lowest, highest and last value are. */
  @property() label = '';

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'img');
  }

  protected override updated(): void {
    const real = this.values.filter((value) => value !== null);
    const say = (value: number) => format(this, value);
    setLabel(this, this.label || (real.length ? `${say(Math.min(...real))} – ${say(Math.max(...real))}, ${say(real.at(-1)!)}` : '–'));
  }

  protected override render() {
    const real = this.values.filter((value) => value !== null);
    if (!real.length) return nothing;
    const high = Math.max(...real);
    if (this.type === 'goal') return html`<div class="plot bars goals">${this.values.map((value) => html`<span class=${(value ?? 0) > 0 ? '' : 'no'}></span>`)}</div>`;
    if (this.type === 'bar') return html`<div class="plot bars">${this.values.map((value) => html`<span style=${styleMap({ height: `${high > 0 ? Math.max(0, value ?? 0) / high * 100 : 0}%` })}></span>`)}</div>`;
    const low = Math.min(...real);
    const range: [number, number] = high > low ? [low, high] : [low - 1, high + 1];
    const last = this.values.at(-1);
    return html`<div class="plot line"><div class="in">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${svg`<path d=${linePath(this.values, range)}></path>`}</svg>
      ${last == null ? nothing : html`<span class="dot" style=${styleMap({ left: this.values.length > 1 ? '100%' : '50%', top: `${(range[1] - last) / (range[1] - range[0]) * 100}%` })}></span>`}
    </div></div>`;
  }
}

define('neo-sparkline', NeoSparkline);

declare global {
  interface HTMLElementTagNameMap { 'neo-sparkline': NeoSparkline }
}
