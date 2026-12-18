import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { boxStyles, entryStyles, NeoTyped } from './entry.js';
import { format } from './format.js';
import { base } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * Several lines of text. It grows with what is typed where the browser can, and can be pulled taller.
 *
 * @element neo-textarea
 * @fires {Event} input - The user types
 * @fires {Event} change - The user is done
 */
export class NeoTextarea extends NeoTyped {
  static override styles = [base, ...entryStyles, boxStyles, css`
    #control { display: block; padding: 14px 18px; line-height: 1.5; resize: vertical; field-sizing: content; min-height: calc(var(--rows) * 1.5em + 28px); max-height: 60vh; }
    .inset #control { padding-top: 34px; min-height: calc(var(--rows) * 1.5em + 48px); }
    .count { float: inline-end; margin: 8px 0 0 12px; color: var(--neo-muted); font-size: 14px; font-variant-numeric: tabular-nums; }
  `];

  protected readonly native: HTMLTextAreaElement = document.createElement('textarea');

  /** How many lines it shows at least. */
  @property({ type: Number }) rows = 4;

  protected override prepare(): void {
    this.native.rows = this.rows;
    this.native.style.setProperty('--rows', String(this.rows));
    super.prepare();
  }

  protected override render() {
    return this.frame({
      below: this.maxlength === undefined ? nothing : html`<div class="count" aria-hidden="true">${fill(texts.partOf, { part: format(this, this.value.length), all: format(this, this.maxlength) })}</div>`,
    });
  }
}

define('neo-textarea', NeoTextarea);

declare global {
  interface HTMLElementTagNameMap { 'neo-textarea': NeoTextarea }
}
