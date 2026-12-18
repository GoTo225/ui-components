import { css, html, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { anchorStyles, NeoCheck } from './check.js';
import { define } from './define.js';
import { base, focusRing } from './styles.js';

/**
 * Says yes to something, for when the form is sent. What happens at once is a neo-switch.
 *
 * @element neo-checkbox
 * @slot - The label
 * @fires {Event} input - The user ticked or cleared it
 * @fires {Event} change - The user ticked or cleared it
 */
export class NeoCheckbox extends NeoCheck {
  static override styles = [base, focusRing, anchorStyles, css`
    :host {
      display: inline-flex;
      align-items: center;
      gap: 14px;
      min-height: 44px;
      border-radius: 14px;
      color: var(--neo-ink);
      font-size: 16px;
      line-height: 1.4;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
    }
    .tick {
      position: relative;
      flex: none;
      width: 28px;
      height: 28px;
      border: 1px solid var(--neo-edge);
      border-radius: 9px;
      background: var(--neo-ground);
      box-shadow: var(--neo-sunk-1);
      transition: background-color var(--neo-move), border-color var(--neo-move), box-shadow var(--neo-move) var(--neo-ease);
    }
    @media (hover: hover) { :host(:hover) .tick { border-color: var(--neo-ink); } }
    svg { position: absolute; inset: -1px; width: 28px; height: 28px; fill: none; stroke: var(--neo-on-accent); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
    path { stroke-dasharray: 20; stroke-dashoffset: 20; transition: stroke-dashoffset var(--neo-move) var(--neo-ease); }
    .on { border-color: var(--neo-accent); background: var(--neo-accent); box-shadow: var(--neo-raised-1); }
    .on path { stroke-dashoffset: 0; }
    .wrong { border-color: var(--neo-danger); outline: 1px solid var(--neo-danger); }
    :host .tick.inactive { border: 1px dashed var(--neo-edge); background: transparent; box-shadow: none; }
    .inactive svg { stroke: var(--neo-muted); }
    :host(:state(inactive)) { color: var(--neo-muted); cursor: not-allowed; }
    @media (forced-colors: active) {
      .on { forced-color-adjust: none; background: Highlight; }
      svg { stroke: HighlightText; }
    }
  `];

  /** Some of what it stands for is ticked, but not all. The next press ticks everything. */
  @property({ type: Boolean, reflect: true }) indeterminate = false;

  protected readonly controlRole = 'checkbox';

  constructor() {
    super();
    // The shared listener has already turned it, and tells the app after this one.
    this.addEventListener('input', () => { this.indeterminate = false; }, { capture: true });
  }

  protected override updated(): void {
    super.updated();
    if (this.indeterminate) this.setAttribute('aria-checked', 'mixed');
  }

  protected override render() {
    const some = this.indeterminate;
    const classes = { tick: true, on: this.checked || some, inactive: this.inactive, wrong: this.complained && !this.checked };
    return html`<span class=${classMap(classes)}><svg aria-hidden="true" viewBox="0 0 28 28">${some ? svg`<path d="M8 14h12"></path>` : svg`<path d="M8 14.5l4 4 8-9"></path>`}</svg>${this.anchorPoint()}</span><slot></slot>`;
  }
}

define('neo-checkbox', NeoCheckbox);

declare global {
  interface HTMLElementTagNameMap { 'neo-checkbox': NeoCheckbox }
}
