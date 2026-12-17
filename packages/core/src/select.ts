import { css, html } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { define } from './define.js';
import { boxStyles, entryStyles, NeoBox } from './entry.js';
import { floating, place } from './float.js';
import './icon.js';
import { optionOf, type NeoOption } from './segmented.js';
import { base, glass } from './styles.js';

/**
 * One of many. A mouse or the keyboard opens a list of glass, a finger the picker of the phone.
 *
 * @element neo-select
 * @fires {Event} input - The user chose another one
 * @fires {Event} change - The user chose another one
 */
export class NeoSelect extends NeoBox {
  static override styles = [base, ...entryStyles, glass, floating, boxStyles, css`
    /* Nothing is typed here, it is pressed. So it is raised. */
    .box { box-shadow: var(--neo-raised-1); cursor: pointer; }
    .control neo-icon { position: absolute; inset-inline-end: 18px; top: calc(50% - 10px); pointer-events: none; transition: transform var(--neo-move) var(--neo-ease); }
    .open .control neo-icon { transform: rotate(180deg); }
    #control { padding-inline-end: 48px; font-weight: 600; text-overflow: ellipsis; cursor: pointer; }
    #control option { background: var(--neo-ground); color: var(--neo-ink); }
    .entry:not(.filled) #control { color: var(--neo-muted); }
    .float:not(.filled) .control:not(:focus-within) #control { color: transparent; }
    .panel { gap: 4px; padding: 10px; max-width: calc(100vw - 16px); }
    .option {
      display: flex;
      flex: none;
      align-items: center;
      gap: 12px;
      min-height: 44px;
      padding: 6px 14px;
      border-radius: 16px;
      outline: none;
      font-weight: 600;
      line-height: 1.3;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      transition: background-color var(--neo-close), transform var(--neo-move) var(--neo-ease);
    }
    .option neo-icon { visibility: hidden; }
    .option[aria-selected=true] neo-icon { visibility: visible; }
    @media (hover: hover) { .option:hover { background: var(--neo-glass-hover); } }
    .option:focus-visible { background: var(--neo-glass-hover); outline: 3px solid var(--neo-accent); outline-offset: -3px; }
    .option:active { transform: scale(.985); transition-duration: var(--neo-press); }
    .option[aria-disabled=true] { opacity: .55; background: none; transform: none; cursor: not-allowed; }
  `];

  // Before the control: from then on, every property that is set asks for them.
  #value = '';
  #listed: unknown[] = [];
  #finger = false;
  #wasOpen = false;
  #typed = '';
  #typedAt = 0;

  protected readonly native: HTMLSelectElement = document.createElement('select');

  /** The chosen value. The attribute is the starting value. */
  @property()
  get value(): string { return this.#value; }
  set value(next: string) {
    const old = this.#value;
    this.#value = String(next ?? '');
    this.requestUpdate('value', old);
  }

  /** The choices: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) options: NeoOption[] = [];

  /** What it says while nothing is chosen. Unless it is required, the user can go back to it. */
  @property() placeholder = '';

  @state() private open = false;
  @query('.panel') private panel!: HTMLElement;

  protected override get formValue(): string { return this.#value; }

  protected override get filled(): boolean { return this.#all.some((one) => one.value === this.#value && (one.value !== '' || !this.placeholder)); }

  /** The placeholder is a choice as well, as long as nothing is fine too. */
  get #all() {
    const options = this.options.map(optionOf);
    return this.placeholder && !this.required ? [{ value: '', label: this.placeholder, disabled: false }, ...options] : options;
  }

  protected override prepare(): void {
    const { native } = this;
    const now = [this.options, this.placeholder, this.required];
    if (now.some((one, i) => one !== this.#listed[i])) {
      this.#listed = now;
      const items = this.#all.map((one) => Object.assign(new Option(one.label, one.value), { disabled: one.disabled }));
      if (this.placeholder && this.required) items.unshift(Object.assign(new Option(this.placeholder, ''), { disabled: true, hidden: true }));
      native.replaceChildren(...items);
    }
    const at = [...native.options].findIndex((one) => one.value === this.#value);
    if (native.selectedIndex !== at) native.selectedIndex = at;
  }

  protected override restore(state: string | null): void { this.value = state ?? this.getAttribute('value') ?? ''; }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#watch(false);
    this.open = false;
  }

  protected override firstUpdated(): void {
    super.firstUpdated();
    const { native } = this;
    native.addEventListener('input', () => { this.value = native.value; });
    native.addEventListener('pointerdown', (event) => {
      this.#finger = event.pointerType === 'touch';
      this.#wasOpen = this.open; // the press itself closes the list
    });
    // Keeps the browser's own list shut, but not the one of a phone.
    native.addEventListener('mousedown', (event) => {
      if (this.#finger || event.button) return;
      event.preventDefault();
      native.focus();
    });
    native.addEventListener('click', () => {
      if (this.#finger || this.inactive) return;
      if (!this.open && !this.#wasOpen) this.#show();
      this.#wasOpen = false;
    });
    native.addEventListener('keydown', (event) => {
      if (![' ', 'Enter', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      this.#show();
    });
  }

  get #items(): HTMLElement[] { return [...this.panel.querySelectorAll<HTMLElement>('.option:not([aria-disabled=true])')]; }

  #show(): void {
    if (!this.#all.length) return;
    this.panel.style.minWidth = `${this.renderRoot.querySelector('.box')!.getBoundingClientRect().width}px`;
    this.panel.showPopover();
    this.open = true;
    this.#place();
    this.#watch(true);
    const chosen = this.panel.querySelector<HTMLElement>('[aria-selected=true]:not([aria-disabled=true])') ?? this.#items[0] ?? this.panel;
    chosen.focus({ preventScroll: true });
    chosen.scrollIntoView({ block: 'nearest' });
  }

  #close(): void {
    if (this.panel.matches(':popover-open')) this.panel.hidePopover();
    this.native.focus({ preventScroll: true });
  }

  // Also when the browser closes it: a press outside.
  #onToggle(event: ToggleEvent): void {
    if (event.newState !== 'closed') return;
    this.#watch(false);
    this.open = false;
  }

  #place = (): void => {
    if (!place(this.panel, this.renderRoot.querySelector('.box')!)) this.panel.hidePopover();
  };

  #onScroll = (event: Event): void => { if (!event.composedPath().includes(this.panel)) this.#place(); };

  #watch(on: boolean): void {
    const change = on ? 'addEventListener' : 'removeEventListener';
    window[change]('resize', this.#place);
    window[change]('scroll', this.#onScroll, true);
  }

  #pick(value: string): void {
    this.#close();
    if (value === this.#value) return;
    this.value = value;
    this.tell('input', 'change');
  }

  #key(event: KeyboardEvent): void {
    const items = this.#items;
    const at = items.indexOf(event.target as HTMLElement);
    const go = (to: number) => items.at(Math.max(0, Math.min(items.length - 1, to)))?.focus();
    const choose = () => { if (!event.repeat && at >= 0) items[at]!.click(); };
    switch (event.key) {
      case 'ArrowDown': go(at + 1); break;
      case 'ArrowUp': go(at - 1); break;
      case 'PageDown': go(at + 8); break;
      case 'PageUp': go(at - 8); break;
      case 'Home': go(0); break;
      case 'End': go(items.length - 1); break;
      case 'Escape': this.#close(); break;
      case 'Enter': choose(); break;
      case ' ': if (this.#typing) this.#type(' ', items, at); else choose(); break;
      // Focus is back on the field, and the browser moves it on from there.
      case 'Tab': this.#close(); return;
      default:
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
        this.#type(event.key, items, at);
    }
    event.preventDefault();
    event.stopPropagation();
  }

  get #typing(): boolean { return this.#typed !== '' && performance.now() - this.#typedAt < 500; }

  /** Typing jumps to the entry that starts with it. One letter again and again steps through. */
  #type(key: string, items: HTMLElement[], at: number): void {
    this.#typed = (this.#typing ? this.#typed : '') + key.toLowerCase();
    this.#typedAt = performance.now();
    const same = [...this.#typed].every((letter) => letter === this.#typed[0]);
    const text = same ? this.#typed[0]! : this.#typed;
    const from = same ? at + 1 : Math.max(at, 0);
    [...items.slice(from), ...items.slice(0, from)].find((item) => item.textContent!.trim().toLowerCase().startsWith(text))?.focus();
  }

  protected override render() {
    return html`<div class=${this.open ? 'open' : ''}>${this.frame()}
      <div class="panel glass" popover="auto" role="listbox" tabindex="-1" aria-label=${this.label || this.getAttribute('aria-label') || this.placeholder} @beforetoggle=${this.#onToggle} @keydown=${this.#key}>
        ${this.#all.map((one) => html`<div class="option" role="option" tabindex="-1" aria-selected=${one.value === this.#value} aria-disabled=${one.disabled}
          @click=${() => { if (!one.disabled) this.#pick(one.value); }}><neo-icon name="check"></neo-icon>${one.label}</div>`)}
      </div></div>`;
  }

  protected override updated(): void {
    super.updated();
    // The arrow belongs to the box, not to what is in it.
    const control = this.renderRoot.querySelector('.control')!;
    if (!control.querySelector('neo-icon')) control.append(Object.assign(document.createElement('neo-icon'), { name: 'down' }));
  }
}

define('neo-select', NeoSelect);

declare global {
  interface HTMLElementTagNameMap { 'neo-select': NeoSelect }
}
