import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { setLabel, setRole } from './aria.js';
import './button.js';
import { define } from './define.js';
import './icon.js';
import { base } from './styles.js';
import { texts } from './texts.js';

/** Something that needs attention. */
export interface NeoAlert {
  value: string;
  heading: string;
  note?: string;
  /** The words on its button. Without them there is none. */
  action?: string;
  /** Good to know, but nothing is wrong. */
  mild?: boolean;
}

export interface NeoAlertDetail { value: string }

/**
 * The things that need attention, each with what can be done about it. Take an entry away when it is settled.
 *
 * @element neo-alerts
 * @fires {CustomEvent<NeoAlertDetail>} neo-action - The button of an entry was pressed. The detail says which
 */
export class NeoAlerts extends LitElement {
  static override styles = [base, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.5; }
    .all { display: grid; gap: 14px; }
    .one { display: flex; gap: 10px; padding: 14px 18px 16px; border-radius: 22px; box-shadow: var(--neo-sunk-2); }
    .one > neo-icon { margin-top: 2px; color: var(--neo-danger); }
    .mild > neo-icon { color: var(--neo-accent); }
    .say { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    b { display: block; font-weight: 700; }
    .note { color: var(--neo-muted); font-size: 15px; }
    neo-button { display: inline-flex; margin-top: 10px; }
    .none { display: flex; align-items: center; gap: 10px; color: var(--neo-muted); }
    .none neo-icon { color: var(--neo-accent); }
    @media (forced-colors: active) { .one { border: 1px solid CanvasText; } }
  `];

  /** Names the list. */
  @property() label = '';

  /** The entries. As an attribute it is JSON. */
  @property({ type: Array }) alerts: NeoAlert[] = [];

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
  }

  protected override updated(): void { setLabel(this, this.label || texts.alert); }

  #act(value: string): void {
    this.dispatchEvent(new CustomEvent<NeoAlertDetail>('neo-action', { detail: { value }, bubbles: true, composed: true }));
  }

  protected override render() {
    return html`<div aria-live="polite">${this.alerts.length ? html`<div class="all" role="list">${this.alerts.map((one) => html`<div class="one ${one.mild ? 'mild' : ''}" role="listitem">
      <neo-icon name=${one.mild ? 'bell' : 'warning'}></neo-icon>
      <div class="say"><b>${one.heading}</b>${one.note ? html`<div class="note">${one.note}</div>` : nothing}${one.action ? html`<neo-button @click=${() => this.#act(one.value)}>${one.action}</neo-button>` : nothing}</div>
    </div>`)}</div>` : html`<div class="none"><neo-icon name="check"></neo-icon>${texts.noAlerts}</div>`}</div>`;
  }
}

define('neo-alerts', NeoAlerts);

declare global {
  interface HTMLElementTagNameMap { 'neo-alerts': NeoAlerts }
}
