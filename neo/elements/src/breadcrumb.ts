import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { Popup, floating } from './float.js';
import './icon.js';
import { link, navigate, type NeoNavItem } from './nav.js';
import { base, glass, innerFocus } from './styles.js';
import { texts } from './texts.js';

/**
 * Where a page is: the way down to it from the start, each step a link back up. The last one is the page itself.
 * Where the way is too long to fit, as on a phone, the steps in the middle go behind one button, on glass.
 *
 * @element neo-breadcrumb
 * @fires {CustomEvent<NeoNavigateDetail>} neo-navigate - The user goes back up. Cancel it to stay, for example to let a router go instead.
 */
export class NeoBreadcrumb extends LitElement {
  static override styles = [base, glass, floating, innerFocus, css`
    :host { display: block; min-width: 0; container-type: inline-size; color: var(--neo-muted); font-size: 15px; }
    ol { display: flex; flex-wrap: nowrap; align-items: center; gap: 2px; margin: 0; padding: 0; list-style: none; }
    li { display: flex; align-items: center; gap: 2px; min-width: 0; }
    li:last-child { flex: 1 1 auto; }
    .sep { flex: none; width: 16px; height: 16px; opacity: .6; }
    :host(:dir(rtl)) .sep { transform: scaleX(-1); }
    .go {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      min-height: 44px;
      padding: 0 10px;
      border: 0;
      border-radius: 14px;
      background: none;
      color: inherit;
      font: inherit;
      font-weight: 600;
      text-decoration: none;
      white-space: nowrap;
      cursor: pointer;
      transition: box-shadow var(--neo-move) var(--neo-ease), color var(--neo-press);
    }
    .go span { overflow: hidden; text-overflow: ellipsis; }
    @media (hover: hover) { .go:hover { color: var(--neo-ink); box-shadow: var(--neo-raised-1); } }
    .go:focus-visible { outline: 3px solid var(--neo-accent); outline-offset: 2px; }
    .here { display: flex; align-items: center; gap: 8px; min-width: 0; padding: 0 10px; color: var(--neo-ink); font-weight: 800; }
    .here span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .hidden { display: none; }
    @container (max-width: 520px) {
      .hidden { display: flex; }
      .middle { display: none; }
      .first.icon .go span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    }
    .panel { gap: 4px; min-width: 200px; padding: 10px; color: var(--neo-ink); }
    .panel .go { justify-content: flex-start; border-radius: 16px; }
    @media (hover: hover) { .panel .go:hover { box-shadow: none; background: var(--neo-glass-hover); } }
  `];

  /** The way down, from the start to the page shown now. As an attribute it is JSON. */
  @property({ type: Array }) items: NeoNavItem[] = [];

  /** Name for screen readers. */
  @property() label = '';

  readonly #popup = new Popup(this, () => this.renderRoot.querySelector<HTMLElement>('.more')?.focus(), '.more');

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
    const items = this.items;
    const last = items.length - 1;
    // Narrow, the first and the last stay; the rest go behind the button.
    const middle = items.slice(1, Math.max(1, last));
    const sep = html`<neo-icon class="sep" name="right" aria-hidden="true"></neo-icon>`;
    const content = (item: NeoNavItem) => html`${item.icon ? html`<neo-icon name=${item.icon}></neo-icon>` : nothing}<span>${item.label}</span>`;
    return html`<nav aria-label=${this.label || texts.breadcrumb}><ol>
      ${items.map((item, i) => {
        if (i === last) return html`<li>${i ? sep : nothing}<span class="here" aria-current="page">${content(item)}</span></li>`;
        return html`${i === 1 && middle.length ? html`<li class="hidden">${sep}<button type="button" class="go more" aria-label=${texts.moreLevels}
            aria-expanded=${String(this.#popup.open)} aria-haspopup="true" @pointerdown=${() => this.#popup.pressed()}
            @click=${() => { if (this.#popup.free) void this.#popup.show('.go'); }}>…</button></li>` : nothing}
          <li class=${middle.includes(item) ? 'middle' : i === 0 && item.icon ? 'first icon' : ''}>${i ? sep : nothing}${link(item, false, content(item), (event) => navigate(this, item, event))}</li>`;
      })}
    </ol>
    <div class="panel glass" popover="auto" @beforetoggle=${this.#popup.onToggle} @keydown=${this.#key}>
      ${middle.map((item) => link(item, false, content(item), (event) => { if (navigate(this, item, event)) this.#popup.close(); }))}
    </div></nav>`;
  }
}

define('neo-breadcrumb', NeoBreadcrumb);

declare global {
  interface HTMLElementTagNameMap { 'neo-breadcrumb': NeoBreadcrumb }
}
