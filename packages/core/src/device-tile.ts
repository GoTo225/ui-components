import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr, setLabel } from './aria.js';
import { NeoControl } from './control.js';
import { define } from './define.js';
import './icon.js';
import { base, focusRing } from './styles.js';
import { texts } from './texts.js';

/**
 * One device. A tap switches it.
 *
 * @element neo-device-tile
 * @slot icon - Your own icon, instead of one by name
 * @fires {Event} input - The user switched it
 * @fires {Event} change - The user switched it
 */
export class NeoDeviceTile extends NeoControl {
  static override styles = [base, focusRing, css`
    :host {
      display: block;
      min-width: 0;
      border-radius: 24px;
      color: var(--neo-ink);
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }
    .tile {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      height: 100%;
      min-height: 134px;
      padding: 16px;
      border: 1px solid transparent;
      border-radius: inherit;
      box-shadow: var(--neo-raised-1);
      transition: box-shadow var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease);
    }
    @media (hover: hover) { :host(:hover) .tile:not(.on) { box-shadow: var(--neo-raised-2); } }
    :host(:active) .tile { transform: scale(.975); transition-duration: var(--neo-press); }
    .on, :host(:active) .tile { box-shadow: var(--neo-sunk-1); }
    .icon {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      color: var(--neo-muted);
      box-shadow: var(--neo-sunk-1);
      transition: background-color var(--neo-move), color var(--neo-move);
    }
    .on .icon { background: var(--neo-accent); color: var(--neo-on-accent); box-shadow: none; }
    .say { min-width: 0; font-size: 15px; line-height: 1.45; overflow-wrap: anywhere; }
    .say b { display: block; font-weight: 700; }
    .say span { color: var(--neo-muted); font-size: 14px; }
    .offline .say span { color: var(--neo-danger); }
    :host([aria-disabled=true]) { cursor: not-allowed; }
    :host([aria-disabled=true]) .tile { transform: none; border: 1px dashed var(--neo-edge); box-shadow: none; }
    :host([aria-disabled=true]) b { color: var(--neo-muted); }
    :host([aria-disabled=true]) .icon { background: none; color: var(--neo-muted); box-shadow: none; border: 1px dashed var(--neo-edge); }
    @media (forced-colors: active) {
      .tile { border-color: ButtonText; }
      .on .icon { forced-color-adjust: none; background: Highlight; color: HighlightText; }
    }
  `];

  /** What it is called. */
  @property() label = '';

  /** What it does while it is on, for example "At 60 %". Without it, "On". */
  @property() status = '';

  /** What to say while it is off, for example "Closed". Without it, "Off". */
  @property({ attribute: 'off-status' }) offStatus = '';

  /** The name of an icon, see neo-icon. */
  @property() icon = '';

  /** Whether it is on. */
  @property({ type: Boolean, reflect: true }) on = false;

  /** It does not answer. It can still be read, but not switched. */
  @property({ type: Boolean, reflect: true }) offline = false;

  protected readonly controlRole = 'button';

  protected override get inactive(): boolean { return super.inactive || this.offline; }

  constructor() {
    super();
    this.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.target !== this || event.repeat) return;
      event.preventDefault();
      this.click();
    });
    this.addEventListener('click', () => {
      this.on = !this.on;
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  get #status(): string {
    return this.offline ? texts.offline : this.on ? this.status || texts.on : this.offStatus || texts.off;
  }

  protected override updated(): void {
    super.updated();
    setLabel(this, [this.label, this.#status].filter(Boolean).join(', '));
    setAttr(this, 'aria-pressed', String(this.on));
  }

  protected override render() {
    return html`<div class="tile ${this.on && !this.offline ? 'on' : ''} ${this.offline ? 'offline' : ''}">
      <span class="icon"><slot name="icon"><neo-icon name=${this.offline ? 'warning' : this.icon}></neo-icon></slot></span>
      <span class="say"><b>${this.label}</b> <span>${this.#status}</span></span>
    </div>`;
  }
}

define('neo-device-tile', NeoDeviceTile);

declare global {
  interface HTMLElementTagNameMap { 'neo-device-tile': NeoDeviceTile }
}
