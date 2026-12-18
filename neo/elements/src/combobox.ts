import { css, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { define } from './define.js';
import { boxStyles, entryStyles, NeoBox } from './entry.js';
import { floating, Popup } from './float.js';
import './icon.js';
import { listStyles, optionOf, plain, wordsOf, type NeoOption, type Option } from './list.js';
import { base, glass } from './styles.js';
import { texts } from './texts.js';

/**
 * One of very many, found by typing. For a short list there is neo-select.
 * To look things up on a server, listen to input, read text, and set options.
 *
 * @element neo-combobox
 * @fires {Event} input - The user types, or chose another one
 * @fires {Event} change - The user chose another one
 */
export class NeoCombobox extends NeoBox {
  static override styles = [base, ...entryStyles, glass, floating, boxStyles, listStyles, css`
    .inside neo-icon { transition: transform var(--neo-move) var(--neo-ease); }
    .open .inside neo-icon { transform: rotate(180deg); }
    /* The list scrolls, not the panel: assistive tools know how to move in a list. */
    .panel { padding: 0; overflow: hidden; }
    .list { display: flex; flex-direction: column; gap: 4px; min-height: 0; padding: 10px; overflow: auto; overscroll-behavior: contain; }
    .list:empty { display: none; }
    .option.active { background: var(--neo-glass-hover); outline: 3px solid var(--neo-accent); outline-offset: -3px; }
    .none { padding: 20px 24px; }
  `];

  // Before the control: from then on, every property that is set asks for them.
  #value = '';
  #before = '';
  #typing = false;
  #shown = 0;

  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'text', autocomplete: 'off', spellcheck: false });
  protected readonly popup: Popup = new Popup(this);

  /** The chosen value. With free it can also be what was typed. The attribute is the starting value. */
  @property()
  get value(): string { return this.#value; }
  set value(next: string) {
    const old = this.#value;
    this.#value = String(next ?? '');
    this.requestUpdate('value', old);
  }

  /** The choices: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) options: NeoOption[] = [];

  /** An example of what to type. It is no replacement for a label. */
  @property() placeholder = '';

  /** Takes any text, the list only helps. */
  @property({ type: Boolean }) free = false;

  /** Shows every choice as it is, for when your app does the filtering. */
  @property({ type: Boolean }) unfiltered = false;

  @state() private active = -1;

  /** What is in the field right now, also before anything is chosen. */
  get text(): string { return this.native.value; }

  protected override get formValue(): string { return this.#value; }
  protected override restore(state: string | null): void {
    this.#typing = false;
    this.value = state ?? this.getAttribute('value') ?? '';
  }

  protected override prepare(): void {
    const { native } = this;
    native.placeholder = this.placeholder;
    if (this.#typing) return;
    const text = (this.options ?? []).map(optionOf).find((one) => one.value === this.#value)?.label ?? (this.free ? this.#value : '');
    if (native.value !== text) native.value = text;
  }

  get #hits(): Option[] {
    const all = this.options.map(optionOf);
    const text = plain(this.native.value);
    return this.#typing && text && !this.unfiltered ? all.filter((one) => plain(one.label).includes(text)) : all;
  }

  protected override firstUpdated(): void {
    const { native } = this;
    for (const [name, value] of Object.entries({ role: 'combobox', 'aria-autocomplete': 'list', 'aria-haspopup': 'listbox', 'aria-controls': 'list' })) native.setAttribute(name, value);
    native.addEventListener('input', () => {
      if (!this.#typing) this.#before = this.#value;
      this.#typing = true;
      if (this.free) this.value = native.value;
      this.sync();
      this.active = native.value && !this.free ? this.#hits.findIndex((one) => !one.disabled) : -1;
      void this.#show();
      this.requestUpdate();
    });
    // Only a choice is a change, and that is told by #pick.
    native.addEventListener('change', (event) => event.stopImmediatePropagation());
    native.addEventListener('click', () => { void this.#show(); });
    native.addEventListener('blur', () => {
      this.#settle();
      this.popup.hide();
    });
    native.addEventListener('keydown', (event) => this.#key(event));
    super.firstUpdated();
  }

  async #show(): Promise<void> {
    if (this.inactive || this.popup.open) return;
    if (!this.#typing) this.active = this.#hits.findIndex((one) => one.value === this.#value);
    await this.popup.show();
  }

  #key(event: KeyboardEvent): void {
    if (event.isComposing) return;
    const { open } = this.popup;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (open) this.#step(event.key === 'ArrowDown' ? 1 : -1);
      else void this.#show();
    } else if (event.key === 'Enter') {
      const hit = open ? this.#hits[this.active] : undefined;
      if (open) {
        event.preventDefault();
        event.stopImmediatePropagation(); // the form waits for the next Enter
      }
      if (hit) this.#pick(hit.value);
      else this.#settle();
      this.popup.hide();
    } else if (event.key === 'Escape' && (open || this.#typing)) {
      event.preventDefault();
      event.stopPropagation();
      if (open) this.popup.hide();
      else this.#pick(this.#before);
    }
  }

  #step(by: number): void {
    const hits = this.#hits;
    if (!hits.some((one) => !one.disabled)) return;
    let at = this.active < 0 && by < 0 ? 0 : this.active;
    do at = (at + by + hits.length) % hits.length; while (hits[at]!.disabled);
    this.active = at;
  }

  #pick(value: string): void {
    const before = this.#typing ? this.#before : this.#value;
    this.#typing = false;
    this.value = value;
    this.popup.hide();
    if (value !== before) this.tell('input', 'change');
  }

  /** The user is done typing: that was the name of a choice, or a text of their own, or it goes back. */
  #settle(): void {
    if (!this.#typing) return;
    const text = this.native.value.trim();
    const hit = this.options.map(optionOf).find((one) => !one.disabled && plain(one.label) === plain(text));
    this.#pick(hit ? hit.value : this.free || !text ? text : this.#before);
  }

  protected override updated(changed?: PropertyValues): void {
    super.updated();
    const { open } = this.popup;
    const { native } = this;
    native.setAttribute('aria-expanded', String(open));
    const active = open ? this.renderRoot.querySelector('.active') : null;
    if (active) native.setAttribute('aria-activedescendant', active.id);
    else native.removeAttribute('aria-activedescendant');
    if (!open) return;
    const count = this.#hits.length;
    if (count !== this.#shown) this.popup.place();
    this.#shown = count;
    if (changed?.has('active')) active?.scrollIntoView({ block: 'nearest' });
  }

  protected override render() {
    const { open } = this.popup;
    const hits = open ? this.#hits : [];
    const stay = (event: Event) => event.preventDefault(); // the focus stays in the field
    return html`<div class=${open ? 'open' : ''}>${this.frame({
      after: html`<button type="button" class="inside" tabindex="-1" aria-hidden="true" ?disabled=${this.inactive} @mousedown=${stay} @click=${() => { this.native.focus(); if (open) this.popup.hide(); else void this.#show(); }}><neo-icon name="down"></neo-icon></button>`,
    })}
      <div class="panel glass" popover="manual" @mousedown=${stay} @beforetoggle=${this.popup.onToggle}>
        <div class="list" id="list" role="listbox" aria-label=${this.label || this.getAttribute('aria-label') || this.placeholder}>${hits.map((one, i) => html`<div class="option ${i === this.active ? 'active' : ''}" id="option-${i}" role="option" aria-selected=${one.value === this.#value} aria-disabled=${one.disabled}
          @click=${() => { if (!one.disabled) this.#pick(one.value); }}>${wordsOf(one)}<neo-icon class="mark" name="check"></neo-icon></div>`)}</div>
        <div role="status">${open && !hits.length ? html`<div class="none">${texts.noHits}</div>` : nothing}</div>
      </div></div>`;
  }
}

define('neo-combobox', NeoCombobox);

declare global {
  interface HTMLElementTagNameMap { 'neo-combobox': NeoCombobox }
}
