import { css, html } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { anchorStyles, NeoCheck } from './check.js';
import { define } from './define.js';
import { base, focusRing } from './styles.js';

/**
 * Turns one thing on or off, at once.
 *
 * @element neo-switch
 * @slot - The label
 * @fires {Event} input - The user switched it
 * @fires {Event} change - The user switched it
 */
export class NeoSwitch extends NeoCheck {
  static override styles = [base, focusRing, anchorStyles, css`
    :host {
      display: inline-flex;
      align-items: center;
      gap: 14px;
      min-height: 44px;
      border-radius: 18px;
      color: var(--neo-ink);
      font-size: 16px;
      font-weight: 600;
      line-height: 1.4;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
    }
    .track {
      position: relative;
      flex: none;
      width: 64px;
      height: 36px;
      margin-inline-start: auto;
      border: 1px solid var(--neo-edge);
      border-radius: 18px;
      background: var(--neo-ground);
      box-shadow: var(--neo-sunk-1);
      transition: background-color var(--neo-move), border-color var(--neo-move), box-shadow var(--neo-move) var(--neo-ease);
    }
    .knob {
      position: absolute;
      inset-inline-start: 4px;
      top: 4px;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: var(--neo-ground);
      box-shadow: 1px 1px 4px rgba(0, 0, 0, .45);
      transition: transform var(--neo-move) var(--neo-pop);
    }
    .on {
      background: var(--neo-accent);
      box-shadow: var(--neo-none), var(--neo-none), inset 2px 2px 5px rgba(0, 0, 0, .35), var(--neo-none-in);
    }
    .on .knob { transform: translateX(28px); }
    :host(:dir(rtl)) .on .knob { transform: translateX(-28px); }
    .inactive { border-style: dashed; background: transparent; box-shadow: none; }
    .inactive .knob { background: var(--neo-edge); box-shadow: none; }
    :host(:state(inactive)) { color: var(--neo-muted); cursor: not-allowed; }
    @media (forced-colors: active) {
      .knob { background: ButtonText; }
      .on { forced-color-adjust: none; background: Highlight; }
      .on .knob { background: HighlightText; }
    }
  `];

  protected readonly controlRole = 'switch';

  protected override render() {
    const classes = { track: true, on: this.checked, inactive: this.inactive };
    return html`<slot></slot><span class=${classMap(classes)}><span class="knob"></span>${this.anchorPoint()}</span>`;
  }
}

define('neo-switch', NeoSwitch);

declare global {
  interface HTMLElementTagNameMap { 'neo-switch': NeoSwitch }
}
