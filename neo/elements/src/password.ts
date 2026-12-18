import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { define } from './define.js';
import { boxStyles, entryStyles, NeoTyped } from './entry.js';
import './icon.js';
import { base, hiddenText } from './styles.js';
import { texts } from './texts.js';

/** A rough guide from length and variety. It knows no list of common passwords. */
function strengthOf(text: string): number {
  if (!text) return 0;
  const kinds = [/\p{Ll}/u, /\p{Lu}/u, /\p{N}/u, /[^\p{L}\p{N}]/u].filter((kind) => kind.test(text)).length;
  const different = new Set(text).size;
  if (text.length < 8 || different < 5) return 1;
  return Math.min(4, 1 + Number(kinds > 1) + Number(text.length >= 12) + Number(kinds > 2 || text.length >= 16));
}

/**
 * A password, with a button to look at it.
 *
 * @element neo-password
 * @fires {Event} input - The user types
 * @fires {Event} change - The user is done
 */
export class NeoPassword extends NeoTyped {
  static override styles = [base, ...entryStyles, boxStyles, hiddenText, css`
    #control::-ms-reveal { display: none; }
    .strength { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }
    .strength i { height: 10px; border: 1px solid var(--neo-edge); border-radius: 5px; box-shadow: var(--neo-sunk-1); transition: background-color var(--neo-move), border-color var(--neo-move); }
    .strength i.on { border-color: var(--neo-accent); background: var(--neo-accent); box-shadow: none; }
    .say { margin-top: 6px; color: var(--neo-muted); font-size: 14px; }
    @media (forced-colors: active) { .strength i.on { forced-color-adjust: none; background: Highlight; } }
  `];

  protected readonly native: HTMLInputElement = document.createElement('input');

  /** Shows how strong it is. A rough guide for a new password, not a check. */
  @property({ type: Boolean }) strength = false;

  @state() private visible = false;

  constructor() {
    super();
    this.native.type = 'password';
    this.native.autocapitalize = 'none';
    this.native.spellcheck = false;
    this.autocomplete = 'current-password';
  }

  override formResetCallback(): void {
    super.formResetCallback();
    this.visible = false;
  }

  protected override prepare(): void {
    this.native.type = this.visible ? 'text' : 'password';
    super.prepare();
  }

  protected override render() {
    const score = this.strength ? strengthOf(this.value) : 0;
    const words = ['', texts.weak, texts.fair, texts.good, texts.strong][score];
    return this.frame({
      after: html`<button type="button" class="inside" aria-label=${texts.showPassword} aria-pressed=${this.visible} ?disabled=${this.inactive} @click=${() => { this.visible = !this.visible; }}><neo-icon name=${this.visible ? 'hide' : 'show'}></neo-icon></button>`,
      below: this.strength ? html`<div class="strength" aria-hidden="true">${[1, 2, 3, 4].map((n) => html`<i class=${n <= score ? 'on' : ''}></i>`)}</div>
        <div class="say" aria-live="polite"><span class="sr">${words ? texts.strength : ''} </span>${words || '\u00A0'}</div>` : nothing,
    });
  }
}

define('neo-password', NeoPassword);

declare global {
  interface HTMLElementTagNameMap { 'neo-password': NeoPassword }
}
