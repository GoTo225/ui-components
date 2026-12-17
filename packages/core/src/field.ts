import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { setAttr } from './aria.js';
import { define } from './define.js';
import { boxStyles, entryStyles, NeoTyped } from './entry.js';
import './icon.js';
import { base } from './styles.js';
import { texts } from './texts.js';

/**
 * One line of text: a name, an address, a search.
 *
 * @element neo-field
 * @slot start - An icon in front of the text
 * @slot end - An icon or a button behind the text
 * @fires {Event} input - The user types
 * @fires {Event} change - The user is done
 */
export class NeoField extends NeoTyped {
  static override styles = [base, ...entryStyles, boxStyles, css`
    #control::-webkit-search-cancel-button { display: none; }
    .clear { visibility: hidden; opacity: 0; transition: opacity var(--neo-move), visibility var(--neo-move); }
    .filled .clear { visibility: visible; opacity: 1; }
  `];

  protected readonly native: HTMLInputElement = document.createElement('input');

  /** What is typed. It brings the right keyboard on a phone, and the browser checks addresses. */
  @property() type: 'text' | 'email' | 'tel' | 'url' | 'search' = 'text';

  /** Which keyboard a phone shows, for example "decimal". Only needed when type is not enough. */
  @property({ attribute: 'inputmode' }) override inputMode = '';

  /** A regular expression that the whole text has to match. Say in fix what it wants. */
  @property() pattern = '';

  /** Which icon stands in front, for example "search". */
  @property() icon = '';

  /** Fixed text in front of what is typed, for example "https://". */
  @property() lead = '';

  /** Fixed text behind what is typed, for example "€ per kWh". */
  @property() unit = '';

  /** Shows a button that empties it. */
  @property({ type: Boolean }) clearable = false;

  @state() private start = false;
  @state() private end = false;

  protected override prepare(): void {
    const { native } = this;
    if (native.type !== this.type) native.type = this.type;
    setAttr(native, 'inputmode', this.inputMode || null);
    setAttr(native, 'pattern', this.pattern || null);
    super.prepare();
  }

  #clear(): void {
    this.value = '';
    this.native.focus();
    this.tell('input', 'change');
  }

  protected override render() {
    const has = (event: Event) => (event.target as HTMLSlotElement).assignedElements().length > 0;
    return this.frame({
      before: html`${this.lead ? html`<span class="side text start" id="lead">${this.lead}</span>` : nothing}
        <span class="side start ${this.icon || this.start ? '' : 'empty'}">${this.icon ? html`<neo-icon name=${this.icon}></neo-icon>` : nothing}<slot name="start" @slotchange=${(event: Event) => { this.start = has(event); }}></slot></span>`,
      after: html`${this.clearable && !this.readonly && !this.inactive ? html`<button type="button" class="inside clear" aria-label=${texts.clear} @click=${this.#clear}><neo-icon name="close"></neo-icon></button>` : nothing}
        <span class="side end ${this.end ? '' : 'empty'}"><slot name="end" @slotchange=${(event: Event) => { this.end = has(event); }}></slot></span>
        ${this.unit ? html`<span class="side text end" id="unit">${this.unit}</span>` : nothing}`,
    });
  }

  protected override updated(): void {
    super.updated();
    this.native.setAttribute('aria-describedby', [this.lead && 'lead', this.unit && 'unit', 'message'].filter(Boolean).join(' '));
  }
}

define('neo-field', NeoField);

declare global {
  interface HTMLElementTagNameMap { 'neo-field': NeoField }
}
