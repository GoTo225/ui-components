import { css, html, nothing } from 'lit';

/** A place to go: a page, or a view of the app. */
export interface NeoNavItem {
  /** Which one it is. The element's value is the value of the place shown now. */
  value: string;
  label: string;
  /** An icon name. */
  icon?: string;
  /** Where the link goes. Without it, only the neo-navigate event tells the app. */
  href?: string;
  /** A short count or word on it, such as 3 new alerts. */
  badge?: string | number;
  disabled?: boolean;
  /** Places below this one. Only the sidebar shows them. */
  children?: NeoNavItem[];
}

export interface NeoNavigateDetail {
  value: string;
  href: string;
}

/**
 * Says that the user is going to a place: neo-navigate first, which an app with a router can cancel and go itself.
 * Then the element shows the place as the current one, and says so with change. True if nothing cancelled it.
 */
export function navigate(host: HTMLElement & { value?: string }, item: NeoNavItem, event?: Event): boolean {
  if (item.disabled) {
    event?.preventDefault();
    return false;
  }
  const go = host.dispatchEvent(new CustomEvent<NeoNavigateDetail>('neo-navigate', {
    detail: { value: item.value, href: item.href ?? '' },
    bubbles: true,
    composed: true,
    cancelable: true,
  }));
  if (!go) {
    event?.preventDefault();
    return false;
  }
  if (host.value !== undefined && host.value !== item.value) {
    host.value = item.value;
    host.dispatchEvent(new Event('change', { bubbles: true }));
  }
  return true;
}

/** Whether a click on a link means another tab or window, which the browser does on its own. */
export const elsewhere = (event: MouseEvent): boolean => event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;

/** A link if the place has an address, otherwise a button. Both look the same. */
export function link(item: NeoNavItem, current: boolean, content: unknown, onClick: (event: MouseEvent) => void, extra: { label?: string; title?: string } = {}) {
  const disabled = item.disabled ? 'true' : nothing;
  return item.href && !item.disabled
    ? html`<a class="go ${current ? 'now' : ''}" href=${item.href} aria-current=${current ? 'page' : nothing} aria-label=${extra.label ?? nothing} title=${extra.title ?? nothing} @click=${onClick}>${content}</a>`
    : html`<button type="button" class="go ${current ? 'now' : ''}" aria-current=${current ? 'page' : nothing} aria-disabled=${disabled} aria-label=${extra.label ?? nothing} title=${extra.title ?? nothing} @click=${onClick}>${content}</button>`;
}

export const badge = (item: NeoNavItem) =>
  item.badge === undefined || item.badge === '' ? nothing : html`<span class="badge">${item.badge}</span>`;

/** Links and buttons of a navigation, on the ground. The current place is pressed in. */
export const navStyles = css`
  .go {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 44px;
    padding: 0 16px;
    border: 0;
    border-radius: 18px;
    background: none;
    color: var(--neo-ink);
    font: inherit;
    font-size: 15px;
    font-weight: 650;
    text-align: start;
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
    transition: box-shadow var(--neo-move) var(--neo-ease), color var(--neo-press), transform var(--neo-press);
  }
  @media (hover: hover) {
    .go:not(.now):not([aria-disabled=true]):hover { box-shadow: var(--neo-raised-1); }
  }
  .go:active:not([aria-disabled=true]) { transform: scale(.97); }
  .go.now { color: var(--neo-accent); box-shadow: var(--neo-sunk-1); }
  .go[aria-disabled=true] { opacity: .5; cursor: not-allowed; }
  .go:focus-visible { outline: 3px solid var(--neo-accent); outline-offset: 2px; }
  .go neo-icon { flex: none; }
  .label { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .badge {
    flex: none;
    min-width: 22px;
    height: 22px;
    margin-inline-start: auto;
    padding: 0 7px;
    border-radius: 11px;
    background: var(--neo-accent);
    color: var(--neo-on-accent);
    font-size: 12px;
    font-weight: 800;
    line-height: 22px;
    text-align: center;
  }
  @media (forced-colors: active) {
    .go.now { outline: 2px solid Highlight; }
    .badge { border: 1px solid CanvasText; }
  }
`;
