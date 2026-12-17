import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setAttr, setLabel, setRole } from './aria.js';
import { define } from './define.js';
import { clamp, format } from './format.js';
import { base } from './styles.js';

/**
 * How much of something there is, as a bar. It only shows; to set a value use neo-slider.
 *
 * @element neo-meter
 */
export class NeoMeter extends LitElement {
  static override styles = [base, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.5; }
    .head { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 6px; font-weight: 600; }
    .head b { font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .rail { position: relative; }
    .track { height: 10px; overflow: hidden; border-radius: 5px; box-shadow: var(--neo-sunk-1); }
    .fill { height: 100%; width: calc(100% * var(--at)); border-radius: inherit; background: var(--neo-accent); transition: width var(--neo-open) var(--neo-ease); }
    .big .track { height: 22px; padding: 3px; border: 1px solid var(--neo-edge); border-radius: 11px; }
    .track .over { background: var(--neo-danger); }
    .mark { position: absolute; top: -6px; bottom: -6px; inset-inline-start: calc(100% * var(--mark) - 1.5px); width: 3px; border-radius: 2px; background: var(--neo-ink); }
    .say { position: relative; height: 20px; margin-top: 8px; color: var(--neo-muted); font-size: 14px; line-height: 20px; }
    .say span { position: absolute; white-space: nowrap; inset-inline-start: clamp(0px, calc(100% * var(--mark) - var(--half, 0px)), calc(100% - 2 * var(--half, 0px))); }
    @media (forced-colors: active) {
      .track { border: 1px solid CanvasText; }
      .fill { forced-color-adjust: none; background: Highlight; }
      .mark { background: CanvasText; }
    }
  `];

  /** What it measures. Shown above it, with the value. */
  @property() label = '';

  @property({ type: Number }) value = 0;
  @property({ type: Number }) min = 0;
  @property({ type: Number }) max = 100;

  /** Goes behind the value, for example "kWh". */
  @property() unit = '';

  /** How many decimals to show. Without it, up to two. */
  @property({ type: Number }) digits: number | undefined;

  /** The thicker bar, for a widget of its own. */
  @property({ type: Boolean }) big = false;

  /** Puts a line across at this value, for example where you should be today. */
  @property({ type: Number }) mark: number | undefined;

  /** What the line means. */
  @property({ attribute: 'mark-label' }) markLabel = '';

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'meter');
    this.#resize.observe(this);
  }

  protected override updated(): void {
    setLabel(this, this.label);
    setAttr(this, 'aria-valuemin', String(this.min));
    setAttr(this, 'aria-valuemax', String(this.max));
    setAttr(this, 'aria-valuenow', String(clamp(this.value, this.min, this.max)));
    const mark = this.mark !== undefined && this.markLabel ? `, ${this.markLabel}: ${format(this, this.mark, this.unit, this.digits)}` : '';
    setAttr(this, 'aria-valuetext', format(this, this.value, this.unit, this.digits) + mark);
    this.#centre();
  }

  /** Centres the words under the line without running over the edges. */
  #centre(): void {
    const say = this.renderRoot.querySelector<HTMLElement>('.say span');
    say?.style.setProperty('--half', `${say.offsetWidth / 2}px`);
  }

  // It may be drawn before it is visible, and has no width until then.
  #resize = new ResizeObserver(() => requestAnimationFrame(() => this.#centre()));

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resize.disconnect();
  }

  #part(value: number): number {
    return this.max > this.min ? (clamp(value, this.min, this.max) - this.min) / (this.max - this.min) : 0;
  }

  protected override render() {
    return html`
      ${this.label ? html`<div class="head"><span>${this.label}</span><b>${format(this, this.value, this.unit, this.digits)}</b></div>` : nothing}
      <div class=${this.big ? 'big' : ''} style=${styleMap({ '--at': String(this.#part(this.value)), '--mark': String(this.#part(this.mark ?? 0)) })}>
        <div class="rail">
          <div class="track"><div class="fill ${this.value > this.max ? 'over' : ''}"></div></div>
          ${this.mark !== undefined ? html`<span class="mark"></span>` : nothing}
        </div>
        ${this.mark !== undefined && this.markLabel ? html`<div class="say"><span>${this.markLabel}</span></div>` : nothing}
      </div>`;
  }
}

define('neo-meter', NeoMeter);

declare global {
  interface HTMLElementTagNameMap { 'neo-meter': NeoMeter }
}
