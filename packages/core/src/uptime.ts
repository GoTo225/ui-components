import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { setLabel, setRole } from './aria.js';
import { define } from './define.js';
import { base } from './styles.js';
import { fill, texts } from './texts.js';

export type NeoUptimeState = 'up' | 'down' | 'unknown';

/**
 * Whether something worked, day by day.
 *
 * @element neo-uptime
 */
export class NeoUptime extends LitElement {
  static override styles = [base, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.5; }
    .head { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 8px; font-weight: 600; }
    .head b { font-weight: 700; white-space: nowrap; }
    .days { display: flex; align-items: flex-end; gap: 2px; height: 30px; }
    .days span { flex: 1 1 0; min-width: 1px; height: 100%; border-radius: 3px; background: var(--neo-accent); }
    .days .down { height: 40%; background: var(--neo-danger); }
    .days .unknown { background: none; border: 1px dashed var(--neo-edge); }
    @media (forced-colors: active) { .days span { forced-color-adjust: none; } }
  `];

  /** What is watched. */
  @property() label = '';

  /** One of "up", "down" or "unknown" for each day, oldest first. As an attribute it is JSON. */
  @property({ type: Array }) days: NeoUptimeState[] = [];

  /** The words on the right. Without them, it counts the good days. */
  @property() summary = '';

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'img');
  }

  get #summary(): string {
    return this.summary || fill(texts.daysUp, { up: this.days.filter((day) => day === 'up').length, all: this.days.length });
  }

  protected override updated(): void {
    setLabel(this, [this.label, this.#summary].filter(Boolean).join(': '));
  }

  protected override render() {
    return html`<div class="head"><span>${this.label}</span><b>${this.#summary}</b></div>
      <div class="days">${this.days.map((day) => html`<span class=${day} title=${texts[day]}></span>`)}</div>`;
  }
}

define('neo-uptime', NeoUptime);

declare global {
  interface HTMLElementTagNameMap { 'neo-uptime': NeoUptime }
}
