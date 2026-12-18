import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { define } from './define.js';
import { boxStyles, entryStyles, NeoBox } from './entry.js';
import './icon.js';
import { plain } from './list.js';
import { listData, listFrom } from './pick.js';
import { base, hiddenText } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * Words the user makes up. Enter or a comma adds one, Backspace takes the last one away.
 *
 * @element neo-tag-input
 * @fires {Event} input - A tag was added or removed
 * @fires {Event} change - A tag was added or removed
 */
export class NeoTagInput extends NeoBox {
  static override styles = [base, ...entryStyles, boxStyles, hiddenText, css`
    .box { flex-wrap: wrap; gap: 8px; padding: 7px; }
    .control { flex: 1 1 170px; }
    #control { min-height: 36px; padding: 0 10px; }
    .tags { display: contents; }
    .tag { display: flex; align-items: center; min-width: 0; max-width: 100%; min-height: 36px; padding-inline-start: 13px; border-radius: 12px; box-shadow: var(--neo-raised-1); font-size: 15px; font-weight: 600; cursor: default; animation: pop var(--neo-move) var(--neo-pop); }
    .tag span { min-width: 0; overflow-wrap: anywhere; }
    @keyframes pop { from { opacity: 0; transform: scale(.8); } }
    @media (prefers-reduced-motion: reduce) { .tag { animation: none; } }
    .tag button { position: relative; display: grid; flex: none; place-items: center; width: 40px; height: 36px; padding: 0; border: 0; border-radius: 12px; background: none; cursor: pointer; }
    /* Room for a finger, also between two lines. */
    .tag button::after { content: ""; position: absolute; inset: -4px -2px; }
    .tag button:disabled { cursor: not-allowed; }
    .tag neo-icon { width: 16px; height: 16px; }
    @media (hover: hover) { .tag button:hover:not(:disabled) { color: var(--neo-danger); } }
    .off .tag { border: 1px dashed var(--neo-edge); box-shadow: none; }
    .float .label { top: 14px; }
    @media (forced-colors: active) { .tag { border: 1px solid CanvasText; } }
  `];

  // Before the control: from then on, every property that is set asks for them.
  #value: string[] = [];

  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'text', autocomplete: 'off', enterKeyHint: 'enter' });

  /** The tags. Form data holds each of them under the same name. The attribute is JSON, and the starting value. */
  @property({ type: Array })
  get value(): string[] { return this.#value; }
  set value(next: string[]) {
    const old = this.#value;
    this.#value = Array.isArray(next) ? next.map(String) : [];
    this.requestUpdate('value', old);
  }

  /** An example of what to type. It is no replacement for a label. */
  @property() placeholder = '';

  /** How many tags there can be. */
  @property({ type: Number }) max: number | undefined;

  /** What just happened, for those who do not see it. */
  @state() private news = '';

  protected override get formValue(): FormData | null { return listData(this.name, this.#value); }
  protected override get formState(): string { return JSON.stringify(this.#value); }
  protected override restore(state: string | null): void {
    this.native.value = '';
    this.value = listFrom(state ?? this.getAttribute('value'));
  }
  protected override get filled(): boolean { return this.#value.length > 0 || this.native.value !== ''; }
  get #full(): boolean { return this.max !== undefined && this.#value.length >= this.max; }

  protected override prepare(): void {
    const { native } = this;
    native.required = this.required && !this.#value.length;
    native.placeholder = this.#full ? '' : this.placeholder;
    native.readOnly = this.#full;
  }

  protected override firstUpdated(): void {
    const { native } = this;
    native.addEventListener('input', (event) => {
      event.stopPropagation(); // half a word is no tag yet
      if (/[,;\n]/.test(native.value)) this.#add();
      this.requestUpdate();
    });
    native.addEventListener('paste', (event) => {
      const text = event.clipboardData?.getData('text') ?? '';
      if (!/[,;\n]/.test(text) || this.#full) return;
      event.preventDefault();
      native.value += text;
      this.#add();
    });
    native.addEventListener('change', (event) => event.stopImmediatePropagation());
    native.addEventListener('blur', () => this.#add());
    native.addEventListener('keydown', (event) => {
      if (event.isComposing) return;
      if (event.key === 'Enter' && native.value.trim()) {
        event.preventDefault();
        event.stopImmediatePropagation(); // the form waits for the next Enter
        this.#add();
      } else if (event.key === 'Backspace' && !native.value && !event.repeat && this.#value.length) this.#remove(this.#value.length - 1);
    });
    super.firstUpdated();
  }

  #add(): void {
    const { native } = this;
    const added: string[] = [];
    for (const text of native.value.split(/[,;\n]/).map((one) => one.trim()).filter(Boolean)) {
      if (this.max !== undefined && this.#value.length + added.length >= this.max) break;
      if (![...this.#value, ...added].some((one) => plain(one) === plain(text))) added.push(text);
    }
    native.value = '';
    this.requestUpdate();
    if (!added.length) return;
    this.value = [...this.#value, ...added];
    this.news = fill(texts.added, { name: added.join(', ') });
    this.tell('input', 'change');
  }

  #remove(at: number): void {
    const name = this.#value[at]!;
    this.value = this.#value.filter((_, i) => i !== at);
    this.news = fill(texts.removed, { name });
    this.native.focus({ preventScroll: true });
    this.tell('input', 'change');
  }

  protected override render() {
    return html`${this.frame({
      before: html`<div class="tags">${this.#value.map((one, i) => html`<div class="tag"><span>${one}</span><button type="button" aria-label=${fill(texts.remove, { name: one })} ?disabled=${this.inactive} @click=${() => this.#remove(i)}><neo-icon name="close"></neo-icon></button></div>`)}</div>`,
    })}<div class="sr" role="status">${this.news || nothing}</div>`;
  }
}

define('neo-tag-input', NeoTagInput);

declare global {
  interface HTMLElementTagNameMap { 'neo-tag-input': NeoTagInput }
}
