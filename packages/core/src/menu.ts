import { LitElement, css, html, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define } from './define.js';
import { NeoMenuItem } from './menu-item.js';
import { base, glass } from './styles.js';

export interface NeoSelectDetail {
  value: string;
  item: NeoMenuItem;
}

const GAP = 8;
const MARGIN = 8;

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
  static override styles = [base, glass, css`
    :host { display: inline-flex; }
    .panel {
      position: fixed;
      inset: auto;
      flex-direction: column;
      gap: 4px;
      margin: 0;
      border: 0;
      min-width: 190px;
      max-width: min(320px, calc(100vw - 16px));
      padding: 10px;
      overflow: auto;
      overscroll-behavior: contain;
      outline: none;
      opacity: 0;
      transform: translateY(var(--from, -8px)) scale(.97);
      pointer-events: none;
      transition:
        opacity var(--neo-close) var(--neo-ease),
        transform var(--neo-close) var(--neo-ease),
        display var(--neo-close) allow-discrete,
        overlay var(--neo-close) allow-discrete;
    }
    .panel:popover-open {
      display: flex;
      opacity: 1;
      transform: none;
      pointer-events: auto;
      transition-duration: var(--neo-open);
    }
    @starting-style {
      .panel:popover-open {
        opacity: 0;
        transform: translateY(var(--from, -8px)) scale(.97);
      }
    }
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
  #onToggle(event: ToggleEvent): void {
    if (event.newState !== 'closed') return;
    this.#watch(false);
    this.open = false;
    this.dispatchEvent(new CustomEvent('neo-close', { bubbles: true, composed: true }));
  }

  #close(): void {
    if (this.panel.matches(':popover-open')) this.panel.hidePopover();
    this.#trigger?.focus({ preventScroll: true });
  }

  #place = (): void => {
    const anchor = (this.#trigger ?? this).getBoundingClientRect();
    const { panel } = this;
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    if (anchor.bottom < 0 || anchor.top > height) {
      this.open = false;
      return;
    }
    panel.style.maxHeight = '';
    const below = height - anchor.bottom - GAP - MARGIN;
    const above = anchor.top - GAP - MARGIN;
    const up = panel.offsetHeight > below && above > below;
    panel.style.maxHeight = `${Math.max(up ? above : below, 96)}px`;

    const rtl = getComputedStyle(this).direction === 'rtl';
    const atRight = (this.align === 'end') !== rtl;
    const left = atRight ? anchor.right - panel.offsetWidth : anchor.left;
    panel.style.left = `${Math.max(MARGIN, Math.min(left, width - panel.offsetWidth - MARGIN))}px`;
    panel.style.top = `${up ? anchor.top - GAP - panel.offsetHeight : anchor.bottom + GAP}px`;
    panel.style.transformOrigin = `${atRight ? 'calc(100% - 30px)' : '30px'} ${up ? '100%' : '0'}`;
    panel.style.setProperty('--from', up ? '8px' : '-8px');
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

  #onClick(event: Event): void {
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

  #onKey(event: KeyboardEvent): void {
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
        @beforetoggle=${this.#onToggle}
        @click=${this.#onClick}
        @keydown=${this.#onKey}
      ><slot></slot></div>`;
  }
}

define('neo-menu', NeoMenu);

declare global {
  interface HTMLElementTagNameMap { 'neo-menu': NeoMenu }
}
