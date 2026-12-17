import { LitElement, css, html, nothing, svg } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setLabel, setRole } from './aria.js';
import { seriesColor } from './chart.js';
import { define } from './define.js';
import { format } from './format.js';
import { base } from './styles.js';

/** One part of a whole. */
export interface NeoShare {
  name: string;
  value: number;
  /** Any CSS colour. Without it, the chart colours are used in their order. */
  color?: string;
}

/** Whole percentages that add up to 100. */
export function percentages(values: number[]): number[] {
  const sum = values.reduce((a, b) => a + b, 0);
  if (!sum) return values.map(() => 0);
  const exact = values.map((value) => value / sum * 100);
  const whole = exact.map(Math.floor);
  const rest = 100 - whole.reduce((a, b) => a + b, 0);
  exact.map((value, i) => [value - whole[i]!, i] as const).sort((a, b) => b[0] - a[0]).slice(0, rest).forEach(([, i]) => { whole[i]!++; });
  return whole;
}

/**
 * How a whole is split up. Good for two to six parts.
 *
 * @element neo-donut
 */
export class NeoDonut extends LitElement {
  static override styles = [base, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.5; }
    .ring { position: relative; width: 190px; max-width: 100%; aspect-ratio: 1; margin: 8px auto 26px; border-radius: 50%; box-shadow: var(--neo-raised-2); }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
    circle { fill: none; stroke-width: 24; transition: opacity var(--neo-move); }
    .dim { opacity: .3; }
    .middle {
      position: absolute;
      inset: 25%;
      display: grid;
      place-content: center;
      border-radius: 50%;
      box-shadow: var(--neo-sunk-1);
      color: var(--neo-muted);
      font-size: 14px;
      line-height: 1.3;
      text-align: center;
      pointer-events: none;
    }
    .middle b { color: var(--neo-ink); font-size: 24px; font-weight: 800; letter-spacing: -.02em; }
    .middle span { max-width: 82px; overflow: hidden; text-overflow: ellipsis; }
    ul { margin: 0; padding: 0; list-style: none; }
    li { display: flex; align-items: center; gap: 10px; min-height: 32px; }
    li b { margin-inline-start: auto; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
    li i { min-width: 42px; color: var(--neo-muted); font-style: normal; font-variant-numeric: tabular-nums; text-align: end; }
    .key { flex: none; width: 12px; height: 12px; border-radius: 4px; background: var(--c); }
    @media (forced-colors: active) { circle, .key { forced-color-adjust: none; } }
  `];

  /** What is split up. Read out, not shown. */
  @property() label = '';

  /** The parts: a list of { name, value }. As an attribute it is JSON. */
  @property({ type: Array }) parts: NeoShare[] = [];

  /** Goes behind each value, for example "kWh". */
  @property() unit = '';

  /** How many decimals to show. Without it, up to two. */
  @property({ type: Number }) digits: number | undefined;

  @state() private active = -1;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
  }

  protected override updated(): void { setLabel(this, this.label); }

  protected override render() {
    const values = this.parts.map((part) => Math.max(0, part.value));
    const sum = values.reduce((a, b) => a + b, 0);
    const percent = percentages(values);
    const r = 72;
    const round = 2 * Math.PI * r;
    const middle = this.active >= 0 ? this.active : values.indexOf(Math.max(...values));
    const enter = (i: number) => () => { this.active = i; };
    const leave = () => { this.active = -1; };
    let before = 0;
    return html`
      <div class="ring">
        <svg viewBox="0 0 200 200" aria-hidden="true">${values.map((value, i) => {
          if (!value) return nothing;
          const length = value / sum * round;
          const gap = length < round ? Math.min(3, length / 2) : 0;
          const at = before;
          before += length;
          return svg`<circle class=${this.active >= 0 && this.active !== i ? 'dim' : ''} cx="100" cy="100" r=${r} @pointerenter=${enter(i)} @pointerleave=${leave}
            style=${styleMap({ stroke: seriesColor(i, this.parts[i]!.color) })} stroke-dasharray=${`${length - gap} ${round}`} stroke-dashoffset=${-at - gap / 2}></circle>`;
        })}</svg>
        <div class="middle" aria-hidden="true">${sum ? html`<b>${format(this, percent[middle]!, '%')}</b><span>${this.parts[middle]!.name}</span>` : '–'}</div>
      </div>
      <ul>${this.parts.map((part, i) => html`<li style=${styleMap({ '--c': seriesColor(i, part.color) })} @pointerenter=${enter(i)} @pointerleave=${leave}>
        <span class="key"></span><span>${part.name}</span><b>${format(this, part.value, this.unit, this.digits)}</b><i>${format(this, percent[i]!, '%')}</i></li>`)}</ul>`;
  }
}

define('neo-donut', NeoDonut);

declare global {
  interface HTMLElementTagNameMap { 'neo-donut': NeoDonut }
}
