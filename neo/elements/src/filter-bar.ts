import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr, setLabel, setRole } from './aria.js';
import './button.js';
import { define } from './define.js';
import './icon.js';
import './menu-item.js';
import './menu.js';
import type { NeoSelectDetail } from './menu.js';
import { base, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/** Something to filter by, for example Room: Kitchen. */
export interface NeoFilter {
  value: string;
  /** What it filters by, for example "Room". */
  name?: string;
  label: string;
}

/**
 * Shows which filters are on, takes them away and adds others.
 *
 * @element neo-filter-bar
 * @fires {Event} input - A filter was added or removed
 * @fires {Event} change - A filter was added or removed
 */
export class NeoFilterBar extends LitElement {
  static override styles = [base, innerFocus, css`
    :host { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; min-width: 0; color: var(--neo-ink); font-size: 15px; line-height: 1.4; }
    .chip { display: flex; align-items: center; min-width: 0; min-height: 44px; padding-inline-start: 16px; border-radius: 14px; box-shadow: var(--neo-raised-1); }
    .chip span { min-width: 0; color: var(--neo-muted); overflow-wrap: anywhere; }
    .chip b { color: var(--neo-ink); font-weight: 700; }
    .chip button { display: grid; flex: none; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 14px; background: none; cursor: pointer; }
    .chip button:disabled { color: var(--neo-muted); cursor: not-allowed; }
    .chip neo-icon { width: 16px; height: 16px; }
    @media (hover: hover) { .chip button:hover:not(:disabled) { color: var(--neo-danger); } }
    @media (forced-colors: active) { .chip { border: 1px solid CanvasText; } }
  `];

  /** Names the group. */
  @property() label = '';

  /** Everything that can be filtered by. As an attribute it is JSON. */
  @property({ type: Array }) filters: NeoFilter[] = [];

  /** The values of the filters that are on. As an attribute it is JSON. */
  @property({ type: Array }) active: string[] = [];

  /** Turns it off. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
  }

  protected override updated(): void {
    setLabel(this, this.label || texts.filters);
    setAttr(this, 'aria-disabled', this.disabled ? 'true' : null);
  }

  #set(active: string[]): void {
    this.active = active;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #add(event: CustomEvent<NeoSelectDetail>): void {
    event.stopPropagation();
    this.#set([...this.active, event.detail.value]);
    // With nothing left to add, the button that had the focus is gone.
    this.#focus(this.active.length - 1, true);
  }

  #remove(value: string): void {
    const at = this.active.indexOf(value);
    this.#set(this.active.filter((one) => one !== value));
    this.#focus(at);
  }

  /** The pressed button is gone, so the focus goes to the next one. */
  #focus(at: number, onlyIfLost = false): void {
    void this.updateComplete.then(() => {
      const add = this.renderRoot.querySelector<HTMLElement>('[slot=trigger]');
      if (onlyIfLost && add) return;
      const chips = this.renderRoot.querySelectorAll<HTMLElement>('.chip button');
      (chips[Math.min(at, chips.length - 1)] ?? add)?.focus();
    });
  }

  protected override render() {
    const say = (filter: NeoFilter) => (filter.name ? `${filter.name}: ${filter.label}` : filter.label);
    const on = this.active.map((value) => this.filters.find((one) => one.value === value)).filter((one) => one !== undefined);
    const off = this.filters.filter((one) => !this.active.includes(one.value));
    const stop = (event: Event) => event.stopPropagation();
    return html`
      ${on.map((filter) => html`<div class="chip"><span>${filter.name} <b>${filter.label}</b></span><button type="button" aria-label=${fill(texts.remove, { name: say(filter) })} ?disabled=${this.disabled} @click=${() => this.#remove(filter.value)}><neo-icon name="close"></neo-icon></button></div>`)}
      ${off.length ? html`<neo-menu @neo-select=${this.#add} @neo-open=${stop} @neo-close=${stop}>
        <neo-button slot="trigger" ?disabled=${this.disabled}><neo-icon name="plus"></neo-icon>${texts.filter}</neo-button>
        ${off.map((filter) => html`<neo-menu-item value=${filter.value}>${say(filter)}</neo-menu-item>`)}
      </neo-menu>` : nothing}
      ${on.length > 1 ? html`<neo-button variant="quiet" ?disabled=${this.disabled} @click=${() => { this.#set([]); this.#focus(0); }}>${texts.clearFilters}</neo-button>` : nothing}`;
  }
}

define('neo-filter-bar', NeoFilterBar);

declare global {
  interface HTMLElementTagNameMap { 'neo-filter-bar': NeoFilterBar }
}
