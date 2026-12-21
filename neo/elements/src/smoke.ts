import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { format } from './format.js';
import { Hold, holdButton, holdStyles } from './hold.js';
import './icon.js';
import { base, card } from './styles.js';
import { fill, texts } from './texts.js';

/** One smoke or carbon monoxide alarm. */
export interface NeoDetector {
  value: string;
  /** Where it is, for example "Kitchen". */
  label: string;
  /** What it senses. */
  kind?: 'smoke' | 'co' | 'both';
  /** What it says now. */
  state?: 'clear' | 'smoke' | 'co' | 'testing';
  /** Its battery, from 0 to 100. */
  battery?: number;
}

/**
 * The smoke and carbon monoxide alarms of a home. When one goes off, it says where, in red,
 * with a button to hush it. Testing takes holding, because the alarms are loud.
 *
 * @element neo-smoke
 * @fires {CustomEvent<void>} neo-test - The user held the button to test all alarms
 * @fires {CustomEvent<void>} neo-hush - The user wants the alarms that went off to be quiet
 */
export class NeoSmoke extends NeoDevice {
  static override styles = [base, card, holdStyles, css`
    ul { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
    li { display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-radius: 18px; box-shadow: var(--neo-raised-1); }
    .dot { flex: none; width: 12px; height: 12px; border-radius: 50%; background: var(--neo-accent); }
    .testing .dot { background: #d99a1e; }
    .alarm .dot { background: var(--neo-danger); box-shadow: 0 0 0 4px color-mix(in srgb, var(--neo-danger) 25%, transparent); }
    li div { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    li b { display: block; font-weight: 700; }
    li span { color: var(--neo-muted); }
    .alarm div span { color: var(--neo-danger); font-weight: 700; }
    .battery { flex: none; color: var(--neo-muted); font-size: 15px; font-variant-numeric: tabular-nums; }
    .battery.low { color: var(--neo-danger); font-weight: 700; }
    .alert {
      display: grid;
      gap: 10px;
      margin-bottom: 16px;
      padding: 18px;
      border-radius: 20px;
      background: var(--neo-danger);
      color: var(--neo-ground);
      box-shadow: var(--neo-raised-1);
    }
    .alert header { display: flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 800; line-height: 1.3; }
    .alert neo-icon { flex: none; width: 30px; height: 30px; }
    @media (prefers-reduced-motion: no-preference) {
      .alert neo-icon { animation: beat 1s ease-in-out infinite; }
      @keyframes beat { 50% { transform: scale(1.15); } }
    }
    .alert p { margin: 0; }
    .alert neo-button { display: flex; }
    .tools { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 16px; }
    .tools .hold { flex: 1; }
    @media (forced-colors: active) { .alert { border: 2px solid CanvasText; } .dot { forced-color-adjust: none; background: CanvasText; } }
  `];

  /** The alarms, as objects. As an attribute it is JSON. */
  @property({ type: Array }) detectors: NeoDetector[] = [];

  /** Below this, a battery counts as low. */
  @property({ type: Number }) low = 20;

  readonly #hold = new Hold(this, () => this.dispatchEvent(new CustomEvent<void>('neo-test', { bubbles: true, composed: true })), () => !this.disabled);

  #state(one: NeoDetector): string {
    if (one.state === 'smoke') return texts.smoke;
    if (one.state === 'co') return texts.carbonMonoxide;
    if (one.state === 'testing') return texts.testing;
    if (one.battery !== undefined && one.battery < this.low) return texts.batteryLow;
    return texts.allClear;
  }

  protected override render() {
    const going = this.detectors.filter((one) => one.state === 'smoke' || one.state === 'co');
    const co = going.some((one) => one.state === 'co');
    return html`
      ${going.length ? html`<div class="alert" role="alert">
        <header><neo-icon name=${co ? 'warning' : 'smoke'}></neo-icon><span>${co ? texts.carbonMonoxide : texts.smoke}: ${going.map((one) => one.label).join(', ')}</span></header>
        <p>${texts.getOut}</p>
        <neo-button ?disabled=${this.disabled} @click=${() => this.dispatchEvent(new CustomEvent<void>('neo-hush', { bubbles: true, composed: true }))}>${texts.hush}</neo-button>
      </div>` : nothing}
      <ul>${this.detectors.map((one) => {
        const alarm = one.state === 'smoke' || one.state === 'co';
        const low = one.battery !== undefined && one.battery < this.low;
        return html`<li class="${alarm ? 'alarm' : ''} ${one.state === 'testing' ? 'testing' : ''}">
          <i class="dot" aria-hidden="true"></i>
          <div><b>${one.label}</b><span>${this.#state(one)}</span></div>
          ${one.battery === undefined ? nothing : html`<span class="battery ${low ? 'low' : ''}">${fill(texts.battery, { value: format(this, one.battery, '%') })}</span>`}
        </li>`;
      })}</ul>
      <div class="tools">${holdButton(this.#hold, { text: texts.holdToTest, icon: 'bell', disabled: this.disabled || going.length > 0 })}</div>`;
  }
}

define('neo-smoke', NeoSmoke);

declare global {
  interface HTMLElementTagNameMap { 'neo-smoke': NeoSmoke }
}
