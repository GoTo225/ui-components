import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { Popup, floating } from './float.js';
import './icon.js';
import { badge, link, navigate, navStyles, type NeoNavItem } from './nav.js';
import { base, glass } from './styles.js';
import { texts } from './texts.js';

/**
 * The bar at the top of an app: its name, the main places, and a few actions. It lies on the ground.
 * Where the places do not fit, as on a phone, they move into a menu of glass behind one button.
 *
 * @element neo-nav-bar
 * @slot brand - The name or logo of the app, at the start
 * @slot actions - A few buttons at the end, such as notifications or the account
 * @fires {CustomEvent<NeoNavigateDetail>} neo-navigate - The user goes to a place. Cancel it to stay, for example to let a router go instead.
 * @fires {Event} change - The current place changed
 */
export class NeoNavBar extends LitElement {
  static override styles = [base, glass, floating, navStyles, css`
    :host { display: block; min-width: 0; container-type: inline-size; color: var(--neo-ink); }
    nav { display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 8px 12px 8px 20px; border-radius: 26px; box-shadow: var(--neo-raised-2); }
    ::slotted([slot=brand]) { flex: none; font-size: 18px; font-weight: 800; }
    .places { display: flex; flex: 1; gap: 6px; min-width: 0; margin: 0; padding: 0; list-style: none; }
    .actions { display: flex; align-items: center; gap: 8px; margin-inline-start: auto; }
    .toggle { display: none; }
    .panel { gap: 4px; min-width: 220px; padding: 10px; }
    .panel .go { border-radius: 16px; }
    .panel .go.now { box-shadow: none; background: var(--neo-glass-hover); }
    @container (max-width: 720px) {
      .places { display: none; }
      .toggle { display: flex; }
    }
    .toggle { align-items: center; gap: 8px; }
  `];

  /** The places. As an attribute it is JSON. */
  @property({ type: Array }) items: NeoNavItem[] = [];

  /** The value of the place shown now. */
  @property() value = '';

  /** Name for screen readers. */
  @property() label = '';

  readonly #popup = new Popup(this, () => this.renderRoot.querySelector<HTMLElement>('.toggle')?.focus(), '.toggle');

  #go(item: NeoNavItem, event: MouseEvent): void {
    if (navigate(this, item, event)) this.#popup.close();
  }

  #key(event: KeyboardEvent): void {
    const links = [...this.renderRoot.querySelectorAll<HTMLElement>('.panel .go')];
    const at = links.indexOf(event.target as HTMLElement);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 }[event.key];
    if (event.key === 'Escape') this.#popup.close();
    else if (next !== undefined) links.at(next % links.length)?.focus();
    else return;
    event.preventDefault();
  }

  protected override render() {
    const open = this.#popup.open;
    const content = (item: NeoNavItem) => html`${item.icon ? html`<neo-icon name=${item.icon}></neo-icon>` : nothing}<span class="label">${item.label}</span>${badge(item)}`;
    return html`<nav aria-label=${this.label || nothing}>
      <slot name="brand"></slot>
      <ul class="places">${this.items.map((item) => html`<li>${link(item, item.value === this.value, content(item), (event) => this.#go(item, event))}</li>`)}</ul>
      <div class="actions">
        <slot name="actions"></slot>
        <button type="button" class="go toggle" aria-expanded=${String(open)} aria-haspopup="true"
          @pointerdown=${() => this.#popup.pressed()} @click=${() => { if (this.#popup.free) void this.#popup.show('.now', '.go'); }}>
          <neo-icon name="menu"></neo-icon><span>${texts.menu}</span></button>
      </div>
      <div class="panel glass" popover="auto" @beforetoggle=${this.#popup.onToggle} @keydown=${this.#key}>
        ${this.items.map((item) => link(item, item.value === this.value, content(item), (event) => this.#go(item, event)))}
      </div>
    </nav>`;
  }
}

define('neo-nav-bar', NeoNavBar);

declare global {
  interface HTMLElementTagNameMap { 'neo-nav-bar': NeoNavBar }
}
