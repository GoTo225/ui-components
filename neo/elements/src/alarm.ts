import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import './icon.js';
import './segmented.js';
import type { NeoSegmented } from './segmented.js';
import { base, card } from './styles.js';
import { texts } from './texts.js';

/**
 * An alarm system: off, at home, or away.
 *
 * @element neo-alarm
 * @slot - What can be done while it rings, for example a button that calls for help
 * @fires {CustomEvent<NeoChangeDetail>} input - The user chose another mode
 * @fires {CustomEvent<NeoChangeDetail>} change - The user chose another mode
 */
export class NeoAlarm extends NeoDevice {
  static override styles = [base, card, css`
    .say { display: flex; align-items: flex-start; gap: 12px; margin-top: 16px; }
    .dot { flex: none; width: 14px; height: 14px; margin-top: 5px; border: 2px solid var(--neo-edge); border-radius: 50%; }
    .armed { border-color: var(--neo-accent); background: var(--neo-accent); }
    b { display: block; font-weight: 700; }
    .say span { color: var(--neo-muted); }
    .ringing b, .ringing neo-icon { color: var(--neo-danger); }
    :host([ringing]) { outline: 3px solid var(--neo-danger); outline-offset: -3px; }
  `];

  /** What it guards. */
  @property() mode: 'off' | 'home' | 'away' = 'off';

  /** A line below, for example "All six doors and windows are closed." */
  @property() note = '';

  /** It went off. */
  @property({ type: Boolean, reflect: true }) ringing = false;

  protected override render() {
    const title = this.ringing ? texts.alarmRinging : { off: texts.alarmOff, home: texts.alarmHome, away: texts.alarmAway }[this.mode];
    return html`
      <neo-segmented label=${this.label || texts.mode} .options=${[{ value: 'off', label: texts.off }, { value: 'home', label: texts.armedHome }, { value: 'away', label: texts.armedAway }]} .value=${this.mode} ?disabled=${this.disabled}
        @input=${(event: Event) => event.stopPropagation()} @change=${(event: Event) => this.commitOnce('mode', (event.target as NeoSegmented).value, event)}></neo-segmented>
      <div class="say ${this.ringing ? 'ringing' : ''}" role=${this.ringing ? 'alert' : 'status'}>
        ${this.ringing ? html`<neo-icon name="warning"></neo-icon>` : html`<i class="dot ${this.mode === 'off' ? '' : 'armed'}"></i>`}
        <div><b>${title}</b>${this.note ? html`<span>${this.note}</span>` : nothing}</div>
      </div>
      ${this.ringing ? html`<slot></slot>` : nothing}`;
  }
}

define('neo-alarm', NeoAlarm);

declare global {
  interface HTMLElementTagNameMap { 'neo-alarm': NeoAlarm }
}
