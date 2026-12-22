import { LitElement, css, html } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define } from './define.js';
import { floating, place } from './float.js';
import { base, glass } from './styles.js';
import { Tiers, tierStyles, type NeoEntryDetail, type NeoMenuEntry } from './tiers.js';

/**
 * A menu of glass whose entries open menus of their own, beside them. With a mouse, resting on an entry opens it;
 * a tap or the arrow keys do too. On a phone, where there is no room beside, a submenu lies over the menu it came
 * from and has a way back at the top.
 *
 * @element neo-tiered-menu
 * @slot trigger - The button that opens the menu
 * @fires {CustomEvent<NeoEntryDetail>} neo-select - An entry without children was chosen. Cancel it to keep the menu open.
 * @fires {CustomEvent<void>} neo-open - The menu opened
 * @fires {CustomEvent<void>} neo-close - The menu closed
 */
export class NeoTieredMenu extends LitElement {
  static override styles = [base, glass, floating, tierStyles, css`
    :host { display: inline-flex; }
  `];

  /** The entries. Entries with children open a submenu. As an attribute it is JSON. */
  @property({ type: Array }) entries: NeoMenuEntry[] = [];

  /** Whether the menu is open. */
  @property({ type: Boolean, reflect: true }) open = false;

  /** Name for screen readers. Without it the trigger's text is used. */
  @property() label = '';

  /** Which side of the trigger it lines up with. */
  @property() align: 'start' | 'end' = 'start';

  @query('.root') private panel!: HTMLElement;

  #trigger: HTMLElement | null = null;
  #wasOpen = false;
  #focusLast = false;

  readonly #tiers = new Tiers({
    entries: () => this.entries,
    choose: (entry) => {
      const chosen = this.dispatchEvent(new CustomEvent<NeoEntryDetail>('neo-select', {
        detail: { value: entry.value ?? '', entry },
        bubbles: true,
        composed: true,
        cancelable: true,
      }));
      if (chosen) this.#close();
    },
    leave: (key) => {
      this.#close();
      if (key === 'Tab') this.#trigger?.focus({ preventScroll: true });
    },
  });

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#watch(false);
    this.open = false;
  }

  /** Opens the menu. */
  show(): void { this.open = true; }

  /** Closes the menu. */
  hide(): void { this.open = false; }

  protected override updated(): void {
    const shown = this.panel.matches(':popover-open');
    if (this.open && !shown) this.#show();
    if (!this.open && shown) this.panel.hidePopover();
    this.#trigger?.setAttribute('aria-expanded', String(this.open));
  }

  #show(): void {
    this.panel.showPopover();
    this.#place();
    this.#watch(true);
    const entries = [...this.panel.querySelectorAll<HTMLElement>(':scope > .item > .entry:not([aria-disabled=true])')];
    (entries.at(this.#focusLast ? -1 : 0) ?? this.panel).focus({ preventScroll: true });
    this.#focusLast = false;
    this.dispatchEvent(new CustomEvent<void>('neo-open', { bubbles: true, composed: true }));
  }

  #close(): void {
    if (this.panel.matches(':popover-open')) this.panel.hidePopover();
    this.#trigger?.focus({ preventScroll: true });
  }

  // Also when the browser closes it: Escape, or a press outside.
  #onToggle(event: ToggleEvent): void {
    if (event.newState !== 'closed') return;
    this.#watch(false);
    this.open = false;
    this.dispatchEvent(new CustomEvent<void>('neo-close', { bubbles: true, composed: true }));
  }

  #place = (): void => {
    if (!this.open) return;
    if (!place(this.panel, this.#trigger ?? this, this.align)) this.open = false;
  };

  #onScroll = (event: Event): void => {
    if (!event.composedPath().some((node) => node instanceof HTMLElement && node.classList.contains('panel'))) this.#place();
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
  #onTriggerDown(): void { this.#wasOpen = this.open; }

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

  protected override render() {
    const trigger = this.#trigger;
    const name = this.label || trigger?.getAttribute('aria-label') || trigger?.textContent?.trim() || '';
    return html`
      <slot name="trigger" @slotchange=${this.#onTriggerSlot} @pointerdown=${this.#onTriggerDown} @click=${this.#onTriggerClick} @keydown=${this.#onTriggerKey}></slot>
      <div class="panel glass root" popover="auto" role="menu" tabindex="-1" aria-label=${name}
        @beforetoggle=${this.#onToggle} @keydown=${this.#tiers.onKey} @click=${this.#tiers.onClick}
        @pointerdown=${this.#tiers.onDown} @pointerover=${this.#tiers.onOver}>${this.#tiers.entries(this.entries)}</div>`;
  }
}

define('neo-tiered-menu', NeoTieredMenu);

declare global {
  interface HTMLElementTagNameMap { 'neo-tiered-menu': NeoTieredMenu }
}
