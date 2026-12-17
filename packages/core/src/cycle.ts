import { css, html, nothing, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp, format } from './format.js';
import { base, card } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * A machine that works through a programme: washing machine, dryer, dishwasher.
 *
 * @element neo-cycle
 * @fires {CustomEvent<NeoChangeDetail>} input - The user changed something
 * @fires {CustomEvent<NeoChangeDetail>} change - The user changed something. The detail says what
 */
export class NeoCycle extends NeoDevice {
  static override styles = [base, card, css`
    .door { position: relative; width: 190px; max-width: 100%; height: 190px; margin: 0 auto; border-radius: 50%; box-shadow: var(--neo-raised-2); }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .ring { transform: rotate(-90deg); }
    .ring circle { fill: none; stroke: var(--neo-shade); stroke-width: 8; stroke-linecap: round; }
    .ring .done { stroke: var(--neo-accent); transition: stroke-dasharray var(--neo-open) var(--neo-ease); }
    .off .ring .done { stroke: var(--neo-edge); }
    .drum { position: absolute; inset: 26px; border-radius: 50%; box-shadow: var(--neo-sunk-2); }
    .drum svg { fill: var(--neo-edge); animation: turn 3.5s linear infinite; animation-play-state: paused; }
    .running .drum svg { animation-play-state: running; }
    @keyframes turn { to { transform: rotate(1turn); } }
    @media (prefers-reduced-motion: reduce) { .drum svg { animation: none; } }
    .middle { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; line-height: 1.35; }
    .middle b { font-size: 32px; font-weight: 800; letter-spacing: -.03em; line-height: 1.1; font-variant-numeric: tabular-nums; }
    .middle .word { font-size: 22px; }
    .middle span { color: var(--neo-muted); font-size: 14px; }
    ol { display: grid; grid-auto-columns: minmax(0, 1fr); grid-auto-flow: column; gap: 8px; margin: 22px 0 0; padding: 0; list-style: none; font-size: 15px; text-align: center; overflow-wrap: anywhere; }
    li::before { content: ""; display: block; height: 10px; margin-bottom: 8px; border: 1px solid var(--neo-edge); border-radius: 5px; box-shadow: var(--neo-sunk-1); }
    li { position: relative; }
    li::after { content: ""; position: absolute; top: 0; inset-inline-start: 0; width: calc(100% * var(--at)); height: 10px; border-radius: 5px; background: var(--neo-accent); transition: width var(--neo-open) var(--neo-ease); }
    .off + ol li::after { background: var(--neo-edge); }
    li[aria-current] { font-weight: 700; }
    .note { margin-top: 14px; color: var(--neo-muted); text-align: center; overflow-wrap: anywhere; }
    neo-button { display: flex; margin-top: 18px; }
    @media (forced-colors: active) { .ring .done { stroke: Highlight; } li::after { forced-color-adjust: none; background: Highlight; } }
  `];

  /** What it does now. */
  @property({ reflect: true }) state: 'ready' | 'running' | 'paused' | 'done' = 'ready';

  /** How many minutes are left. */
  @property({ type: Number }) remaining = 0;

  /** How much of the programme is done, from 0 to 100. */
  @property({ type: Number }) progress = 0;

  /** The names of the steps, for example Wash, Rinse, Spin. As an attribute it is JSON. */
  @property({ type: Array }) steps: string[] = [];

  /** Which step it is at. The first is 0. */
  @property({ type: Number }) step = 0;

  /** How much of this step is done, from 0 to 100. */
  @property({ type: Number, attribute: 'step-progress' }) stepProgress = 0;

  /** A line below, for example the programme. */
  @property() note = '';

  protected override render() {
    const { state } = this;
    const minutes = Math.max(0, Math.round(this.remaining));
    const long = minutes >= 60;
    const time = long ? `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}` : format(this, minutes);
    const unit = long ? texts.hours : texts.minutes;
    const part = state === 'done' ? 100 : state === 'ready' ? 0 : clamp(this.progress, 0, 100);
    const at = (i: number) => (state === 'done' || (state !== 'ready' && i < this.step) ? 1 : state !== 'ready' && i === this.step ? clamp(this.stepProgress, 0, 100) / 100 : 0);
    const left = fill(texts.timeLeft, { value: `${time} ${unit}` });
    const say = { ready: texts.ready, running: left, paused: `${texts.paused}, ${left}`, done: texts.done }[state];
    const busy = state === 'running';
    return html`
      <div class="door ${state} ${this.disabled ? 'off' : ''}" role="progressbar" aria-label=${this.label || texts.timer} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(part)} aria-valuetext=${say}>
        <svg class="ring" aria-hidden="true" viewBox="0 0 190 190"><circle cx="95" cy="95" r="84"></circle>${part ? svg`<circle class="done" cx="95" cy="95" r="84" pathLength="100" stroke-dasharray=${`${part} 200`}></circle>` : nothing}</svg>
        <div class="drum"><svg aria-hidden="true" viewBox="0 0 138 138">${Array.from({ length: 12 }, (_, i) => svg`<circle cx="125" cy="69" r="3.5" transform=${`rotate(${i * 30} 69 69)`}></circle>`)}</svg>
          <div class="middle">${state === 'done' ? html`<b class="word">${texts.done}</b>` : html`<b>${time}</b><span>${unit}</span>`}</div></div>
      </div>
      ${this.steps.length ? html`<ol>${this.steps.map((step, i) => html`<li aria-current=${(busy || state === 'paused') && i === this.step ? 'step' : nothing} style=${styleMap({ '--at': String(at(i)) })}>${step}</li>`)}</ol>` : nothing}
      ${this.note ? html`<div class="note">${this.note}</div>` : nothing}
      <neo-button ?disabled=${this.disabled} @click=${() => this.commitOnce('state', busy ? 'paused' : 'running')}>${busy ? texts.pause : state === 'paused' ? texts.resume : texts.start}</neo-button>`;
  }
}

define('neo-cycle', NeoCycle);

declare global {
  interface HTMLElementTagNameMap { 'neo-cycle': NeoCycle }
}
