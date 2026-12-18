import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import './icon.js';
import { sayStyles } from './parts.js';
import { base, card } from './styles.js';
import './switch.js';
import { texts } from './texts.js';

/**
 * The home network or its router. Set busy while it restarts.
 *
 * @element neo-network
 * @fires {CustomEvent<NeoChangeDetail>} input - The user changed something
 * @fires {CustomEvent<NeoChangeDetail>} change - The user changed something. The detail says what
 * @fires {CustomEvent<void>} neo-restart - The user wants to restart it
 */
export class NeoNetwork extends NeoDevice {
  static override styles = [base, card, sayStyles, css`
    .top { display: flex; align-items: center; gap: 16px; }
    .sign { display: grid; flex: none; place-items: center; width: 52px; height: 52px; border: 1px solid transparent; border-radius: 50%; color: var(--neo-danger); box-shadow: var(--neo-sunk-1); transition: background-color var(--neo-move), color var(--neo-move); }
    .online { background: var(--neo-accent); color: var(--neo-on-accent); box-shadow: none; }
    .wait { color: var(--neo-muted); }
    .say b { font-size: 18px; font-weight: 700; letter-spacing: -.01em; }
    neo-switch { display: flex; margin-top: 12px; }
    neo-button { display: flex; margin-top: 12px; }
    @media (forced-colors: active) { .sign { border-color: CanvasText; } }
  `];

  /** Whether it is connected. */
  @property({ type: Boolean, reflect: true }) online = false;

  /** It is restarting. */
  @property({ type: Boolean, reflect: true }) busy = false;

  /** A line below, for example "12 devices". */
  @property() note = '';

  /** Whether guests can use it. Leave it out if it has no guest network. */
  @property({ type: Boolean }) guests: boolean | undefined;

  protected override render() {
    const guests = (event: Event) => this.take('guests', event);
    const off = this.disabled || this.busy;
    return html`
      <div class="top">
        <span class="sign ${this.busy ? 'wait' : this.online ? 'online' : ''}"><neo-icon name=${this.online || this.busy ? 'wifi' : 'warning'}></neo-icon></span>
        <div class="say" aria-live="polite"><b>${this.busy ? texts.restarting : this.online ? texts.online : texts.offline}</b>${this.note ? html`<span>${this.note}</span>` : nothing}</div>
      </div>
      ${this.guests === undefined ? nothing : html`<neo-switch .checked=${this.guests} ?disabled=${off} @input=${guests} @change=${guests}>${texts.guests}</neo-switch>`}
      <neo-button ?disabled=${off} @click=${() => this.dispatchEvent(new CustomEvent<void>('neo-restart', { bubbles: true, composed: true }))}>${this.busy ? texts.restarting : texts.restart}</neo-button>`;
  }
}

define('neo-network', NeoNetwork);

declare global {
  interface HTMLElementTagNameMap { 'neo-network': NeoNetwork }
}
