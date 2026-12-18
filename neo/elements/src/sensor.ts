import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { setLabel, setRole } from './aria.js';
import { define } from './define.js';
import './icon.js';
import { base } from './styles.js';

/**
 * What a sensor says. It only shows, there is nothing to press.
 *
 * @element neo-sensor
 * @slot icon - Your own icon, instead of one by name
 */
export class NeoSensor extends LitElement {
  static override styles = [base, css`
    :host {
      display: block;
      min-width: 0;
      padding: 14px 16px;
      border: 1px solid transparent;
      border-radius: 20px;
      color: var(--neo-ink);
      font-size: 14px;
      line-height: 1.5;
      box-shadow: var(--neo-raised-1);
      overflow-wrap: anywhere;
    }
    :host([alert]) { border-color: var(--neo-danger); }
    .icon { display: block; height: 20px; margin-bottom: 8px; color: var(--neo-accent); }
    .icon neo-icon { display: flex; }
    :host([alert]) .icon { color: var(--neo-danger); }
    b { display: block; font-size: 16px; font-weight: 700; }
    span { color: var(--neo-muted); }
    @media (forced-colors: active) { :host { border-color: CanvasText; } }
  `];

  /** Which sensor, for example "Motion, hall". */
  @property() label = '';

  /** What it says, for example "Quiet" or "612 ppm". */
  @property() value = '';

  /** The name of an icon, see neo-icon. */
  @property() icon = '';

  /** Something is wrong. The icon changes too, so that it does not depend on the colour. */
  @property({ type: Boolean, reflect: true }) alert = false;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
  }

  protected override updated(): void { setLabel(this, this.label); }

  protected override render() {
    return html`<div class="icon"><slot name="icon"><neo-icon name=${this.alert ? 'warning' : this.icon}></neo-icon></slot></div>
      <b aria-live="polite">${this.value}</b><span>${this.label}</span>`;
  }
}

define('neo-sensor', NeoSensor);

declare global {
  interface HTMLElementTagNameMap { 'neo-sensor': NeoSensor }
}
