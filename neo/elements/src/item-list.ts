import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import './icon.js';
import { base, innerFocus } from './styles.js';
import { texts } from './texts.js';

/** One row of a list. */
export interface NeoListItem {
  /** Tells it apart, for neo-select. Without it, the label does. */
  value?: string;
  label: string;
  /** A second, quieter line, such as what it is doing. */
  note?: string;
  /** An icon in the hollow in front. */
  icon?: string;
  /** A letter or two in the hollow in front, when there is no icon. */
  mark?: string;
  /** A short value at the end, such as "19.5°". */
  meta?: string;
  /** Something is wrong: the note is red. */
  danger?: boolean;
  /** Makes the row a link. */
  href?: string;
  disabled?: boolean;
}

/** A row of a list was chosen. */
export interface NeoListDetail { value: string; item: NeoListItem }

/**
 * Rows of things with a line or two each, such as rooms with their temperature.
 * Rows can be pressed when the list is actionable or a row has a link.
 *
 * @element neo-list
 * @fires {CustomEvent<NeoListDetail>} neo-select - A row was pressed. Cancel it to stop a link from being followed.
 */
export class NeoList extends LitElement {
  static override styles = [base, innerFocus, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.4; }
    ul { margin: 0; padding: 8px 24px; list-style: none; border-radius: 30px; box-shadow: var(--neo-raised-2); }
    :host([flat]) ul { padding: 0; box-shadow: none; }
    li { border-bottom: 1px solid var(--neo-shade); }
    li:last-child { border-bottom: 0; }
    .row { display: flex; align-items: center; gap: 16px; width: 100%; min-height: 72px; padding: 12px 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; text-decoration: none; }
    a.row, button.row { margin: 0 -12px; width: calc(100% + 24px); padding-inline: 12px; border-radius: 20px; cursor: pointer; transition: box-shadow var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease); }
    @media (hover: hover) { a.row:hover, button.row:hover { box-shadow: var(--neo-raised-1); } }
    a.row:active, button.row:active { box-shadow: var(--neo-sunk-1); transform: scale(.99); transition-duration: var(--neo-press); }
    a.row:focus-visible { outline: 3px solid var(--neo-accent); outline-offset: 3px; }
    button.row:disabled { opacity: .55; cursor: not-allowed; box-shadow: none; transform: none; }
    .lead { display: grid; flex: none; place-items: center; width: 48px; height: 48px; border-radius: 16px; box-shadow: var(--neo-sunk-1); color: var(--neo-accent); font-weight: 800; }
    .lead neo-icon { width: 22px; height: 22px; }
    .words { flex: 1; min-width: 0; }
    .label { display: block; font-weight: 700; overflow-wrap: anywhere; }
    .note { display: block; color: var(--neo-muted); font-size: 15px; }
    .danger .note { color: var(--neo-danger); }
    .meta { flex: none; font-weight: 700; font-variant-numeric: tabular-nums; }
    .go { flex: none; width: 18px; height: 18px; color: var(--neo-muted); }
    .go:dir(rtl) { transform: scaleX(-1); }
    .empty { padding: 24px 0; color: var(--neo-muted); text-align: center; }
    @media (forced-colors: active) { ul { border: 1px solid CanvasText; } .lead { border: 1px solid CanvasText; } }
  `];

  /** The rows. As an attribute it is JSON. */
  @property({ type: Array }) items: NeoListItem[] = [];

  /** Every row can be pressed, and fires neo-select. */
  @property({ type: Boolean, reflect: true }) actionable = false;

  /** Without its own raised card, for use inside one. */
  @property({ type: Boolean, reflect: true }) flat = false;

  /** Name for screen readers. */
  @property() label = '';

  /** What it says when there are no rows. */
  @property() empty = '';

  #press(item: NeoListItem, event: MouseEvent): void {
    if (item.href && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    const go = this.dispatchEvent(new CustomEvent<NeoListDetail>('neo-select', { detail: { value: item.value ?? item.label, item }, bubbles: true, cancelable: true }));
    if (!go) event.preventDefault();
  }

  protected override render() {
    if (!this.items.length) return html`<ul aria-label=${this.label || nothing}><li class="empty">${this.empty || texts.empty}</li></ul>`;
    return html`<ul aria-label=${this.label || nothing}>${this.items.map((item) => {
      const inner = html`${item.icon || item.mark ? html`<span class="lead" aria-hidden="true">${item.icon ? html`<neo-icon name=${item.icon}></neo-icon>` : item.mark}</span>` : nothing}
        <span class="words"><span class="label">${item.label}</span>${item.note ? html`<span class="note">${item.note}</span>` : nothing}</span>
        ${item.meta ? html`<span class="meta">${item.meta}</span>` : nothing}`;
      const press = (event: MouseEvent) => this.#press(item, event);
      return html`<li class=${item.danger ? 'danger' : ''}>${item.href && !item.disabled
        ? html`<a class="row" href=${item.href} @click=${press}>${inner}<neo-icon class="go" name="right"></neo-icon></a>`
        : this.actionable
          ? html`<button type="button" class="row" ?disabled=${!!item.disabled} @click=${press}>${inner}<neo-icon class="go" name="right"></neo-icon></button>`
          : html`<div class="row">${inner}</div>`}</li>`;
    })}</ul>`;
  }
}

define('neo-list', NeoList);

declare global {
  interface HTMLElementTagNameMap { 'neo-list': NeoList }
}
