import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { format } from './format.js';
import './icon.js';
import { base } from './styles.js';

/**
 * One big number, and how it changed.
 *
 * @element neo-stat
 * @slot - What goes below, for example a sparkline
 */
export class NeoStat extends LitElement {
  static override styles = [base, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 15px; line-height: 1.5; }
    .value { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; line-height: 1.2; }
    b { font-size: 40px; font-weight: 800; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
    .unit { color: var(--neo-muted); font-size: 16px; font-weight: 600; }
    .change { display: flex; align-items: flex-start; gap: 6px; margin-top: 4px; }
    .change neo-icon { width: 18px; height: 18px; margin-top: 2px; color: var(--neo-accent); }
    .bad neo-icon { color: var(--neo-danger); }
    ::slotted(*) { margin-top: 14px; }
  `];

  /** The number. */
  @property({ type: Number }) value = 0;

  /** Stands behind the number, for example "kWh" or "of 12 online". */
  @property() unit = '';

  /** How many decimals to show. Without it, up to two. */
  @property({ type: Number }) digits: number | undefined;

  /** A sentence about it, for example "3.1 kWh less than last week". */
  @property() change = '';

  /** Puts an arrow before the sentence. */
  @property() trend: 'none' | 'up' | 'down' = 'none';

  /** Colours the arrow as bad news. */
  @property({ type: Boolean }) bad = false;

  protected override render() {
    const arrow = this.trend === 'up' ? 'rise' : this.trend === 'down' ? 'fall' : '';
    return html`
      <div class="value"><b>${format(this, this.value, '', this.digits)}</b>${this.unit ? html`<span class="unit">${this.unit}</span>` : nothing}</div>
      ${this.change ? html`<div class="change ${this.bad ? 'bad' : ''}">${arrow ? html`<neo-icon name=${arrow}></neo-icon>` : nothing}<span>${this.change}</span></div>` : nothing}
      <slot></slot>`;
  }
}

define('neo-stat', NeoStat);

declare global {
  interface HTMLElementTagNameMap { 'neo-stat': NeoStat }
}
