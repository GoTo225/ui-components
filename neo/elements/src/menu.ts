import { LitElement, css, html, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define } from './define.js';
import { floating, place } from './float.js';
import { NeoMenuItem } from './menu-item.js';
import { base, glass } from './styles.js';

export interface NeoSelectDetail {
  value: string;
  item: NeoMenuItem;
}

/**
 * A list of actions that opens from a button. It floats, so it is made of glass.
 *
 * @element neo-menu
 * @slot trigger - The button that opens the menu
 * @slot - neo-menu-item elements, with hr between groups
 * @fires {CustomEvent<NeoSelectDetail>} neo-select - An entry was chosen. Cancel it to keep the menu open.
 * @fires {CustomEvent<void>} neo-open - The menu opened
 * @fires {CustomEvent<void>} neo-close - The menu closed
 */
export class NeoMenu extends LitElement {
  static override styles: CSSResultGroup = [base, glass, floating, css`
    :host { display: inline-flex; }
    .panel { gap: 4px; min-width: 190px; max-width: min(320px, calc(100vw - 16px)); padding: 10px; }
    ::slotted(hr) {
      flex: none;
      width: auto;
      height: 1px;
      margin: 4px 14px;
      border: 0;
      background: var(--neo-shade);
    }
  `];

  /** Whether the menu is open. */
  @property({ type: Boolean, reflect: true }) open = false;

  /** Name for screen readers. Without it the trigger's text is used. */
  @property() label = '';

  /** Which side of the trigger it lines up with. */
  @property() align: 'start' | 'end' = 'start';

  @query('.panel') private panel!: HTMLElement;

  #trigger: HTMLElement | null = null;
  #focusLast = false;
  #wasOpen = false;
  #typed = '';
  #typedAt = 0;

  get #items(): NeoMenuItem[] {
    return [...this.querySelectorAll('neo-menu-item')].filter((item) => !item.disabled && !item.hidden);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#watch(false);
    this.open = false;
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!changed.has('open')) return;
    const shown = this.panel.matches(':popover-open');
    if (this.open && !shown) this.#show();
    if (!this.open && shown) this.panel.hidePopover();
    this.#trigger?.setAttribute('aria-expanded', String(this.open));
  }

  #show(): void {
    this.panel.showPopover();
    this.#place();
    this.#watch(true);
    (this.#items.at(this.#focusLast ? -1 : 0) ?? this.panel).focus({ preventScroll: true });
    this.#focusLast = false;
    this.dispatchEvent(new CustomEvent('neo-open', { bubbles: true, composed: true }));
  }

  // Also runs when the browser closes it: Escape, or a press outside.
  protected onToggle(event: ToggleEvent): void {
    if (event.newState !== 'closed') return;
    this.#watch(false);
    this.open = false;
    this.dispatchEvent(new CustomEvent('neo-close', { bubbles: true, composed: true }));
  }

  #close(): void {
    if (this.panel.matches(':popover-open')) this.panel.hidePopover();
    this.giveFocusBack();
  }

  /** Where the focus goes when the menu closes. */
  protected giveFocusBack(): void {
    this.#trigger?.focus({ preventScroll: true });
  }

  /** What the menu opens from. */
  protected anchor(): Element {
    return this.#trigger ?? this;
  }

  #place = (): void => {
    if (!place(this.panel, this.anchor(), this.align)) this.open = false;
  };

  #onScroll = (event: Event): void => {
    if (event.target !== this.panel) this.#place();
  };

  #watch(on: boolean): void {
    const change = on ? 'addEventListener' : 'removeEventListener';
    window[change]('resize', this.#place);
    window[change]('scroll', this.#onScroll, true);
  }

  #onTriggerSlot(event: Event): void {
    this.#trigger = ((event.target as HTMLSlotElement).assignedElements()[0] as HTMLElement | undefined) ?? null;
    this.#trigger?.setAttribute('aria-haspopup', 'menu');
    this.#trigger?.setAttribute('aria-expanded', String(this.open));
    this.requestUpdate();
  }

  // The browser closes the menu on press. Without this note the click that follows would open it again.
  #onTriggerDown(): void {
    this.#wasOpen = this.open;
  }

  #onTriggerClick(): void {
    this.open = !(this.open || this.#wasOpen);
    this.#wasOpen = false;
  }

  #onTriggerKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    this.#focusLast = event.key === 'ArrowUp';
    this.open = true;
  }

  #itemOf(event: Event): NeoMenuItem | undefined {
    return event.composedPath().find((node): node is NeoMenuItem => node instanceof NeoMenuItem);
  }

  protected onClick(event: Event): void {
    const item = this.#itemOf(event);
    if (!item || item.disabled) return;
    const select = new CustomEvent<NeoSelectDetail>('neo-select', {
      detail: { value: item.value, item },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    if (this.dispatchEvent(select)) this.#close();
  }

  protected onKey(event: KeyboardEvent): void {
    const items = this.#items;
    const current = this.#itemOf(event);
    const at = current ? items.indexOf(current) : -1;
    const go = (index: number) => items.at(index % items.length)?.focus();
    switch (event.key) {
      case 'ArrowDown': go(at + 1); break;
      case 'ArrowUp': go(at < 0 ? -1 : at - 1); break;
      case 'Home': go(0); break;
      case 'End': go(-1); break;
      case 'Escape': this.#close(); break;
      // Focus is back on the trigger, and the browser moves it on from there.
      case 'Tab': this.#close(); return;
      case 'Enter': if (!event.repeat) current?.click(); break;
      case ' ':
        if (this.#typing) this.#type(' ', at);
        else if (!event.repeat) current?.click();
        break;
      default:
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
        this.#type(event.key, at);
    }
    event.preventDefault();
    event.stopPropagation();
  }

  get #typing(): boolean {
    return this.#typed !== '' && performance.now() - this.#typedAt < 500;
  }

  /** Typing jumps to the entry that starts with it. One letter again and again steps through. */
  #type(key: string, at: number): void {
    this.#typed = (this.#typing ? this.#typed : '') + key.toLowerCase();
    this.#typedAt = performance.now();
    const same = [...this.#typed].every((letter) => letter === this.#typed[0]);
    const text = same ? this.#typed[0]! : this.#typed;
    const items = this.#items;
    const from = same ? at + 1 : Math.max(at, 0);
    [...items.slice(from), ...items.slice(0, from)]
      .find((item) => item.textContent!.trim().toLowerCase().startsWith(text))
      ?.focus();
  }

  protected override render() {
    const trigger = this.#trigger;
    const name = this.label || trigger?.getAttribute('aria-label') || trigger?.textContent?.trim() || '';
    return html`
      <slot
        name="trigger"
        @slotchange=${this.#onTriggerSlot}
        @pointerdown=${this.#onTriggerDown}
        @click=${this.#onTriggerClick}
        @keydown=${this.#onTriggerKey}
      ></slot>
      <div
        class="panel glass"
        popover="auto"
        role="menu"
        tabindex="-1"
        aria-label=${name}
        @beforetoggle=${this.onToggle}
        @click=${this.onClick}
        @keydown=${this.onKey}
      ><slot></slot></div>`;
  }
}

define('neo-menu', NeoMenu);

declare global {
  interface HTMLElementTagNameMap { 'neo-menu': NeoMenu }
}
