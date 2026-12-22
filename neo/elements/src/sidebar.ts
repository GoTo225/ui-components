import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { define } from './define.js';
import { floating, placeBeside } from './float.js';
import './icon.js';
import { badge, link, navigate, navStyles, type NeoNavItem } from './nav.js';
import type { NeoToggleDetail } from './panel.js';
import { base, glass } from './styles.js';
import { texts } from './texts.js';

const holds = (item: NeoNavItem, value: string): boolean => item.value === value || !!item.children?.some((child) => holds(child, value));

/**
 * The places of an app, one above the other, with groups that fold open. It lies on the ground beside the page.
 * Narrowed to a rail it shows only the icons, and a group opens its places beside it, on glass.
 * On a phone, put it in a neo-drawer with the flat attribute.
 *
 * @element neo-sidebar
 * @slot header - At the top, such as the name of the app
 * @slot footer - At the bottom, such as the account
 * @fires {CustomEvent<NeoNavigateDetail>} neo-navigate - The user goes to a place. Cancel it to stay, for example to let a router go instead.
 * @fires {Event} change - The current place changed
 * @fires {CustomEvent<NeoToggleDetail>} neo-toggle - The user narrowed it to a rail, or widened it
 */
export class NeoSidebar extends LitElement {
  static override styles = [base, glass, floating, navStyles, css`
    :host { display: block; width: 272px; min-height: 100%; color: var(--neo-ink); transition: width var(--neo-move) var(--neo-ease); }
    :host([collapsed]) { width: 84px; }
    nav { display: flex; flex-direction: column; gap: 6px; height: 100%; padding: 16px 12px; border-radius: 28px; box-shadow: var(--neo-raised-2); }
    :host([flat]) nav { padding: 0; border-radius: 0; box-shadow: none; }
    ul { display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0; list-style: none; }
    .places { flex: 1; min-height: 0; overflow-y: auto; margin: -6px; padding: 6px; }
    ul ul { margin-top: 4px; padding-inline-start: 22px; }
    ul ul .go { min-height: 40px; font-weight: 600; }
    .go { width: 100%; }
    .fold { margin-inline-start: auto; transition: transform var(--neo-move) var(--neo-ease); }
    [aria-expanded=true] > .fold { transform: rotate(180deg); }
    :host([collapsed]) nav > ul > li > .go, :host([collapsed]) .rail { justify-content: center; padding: 0; }
    :host([collapsed]) nav > ul > li > .go > .label, :host([collapsed]) .fold { display: none; }
    :host([collapsed]) nav > ul > li > .go .badge { position: absolute; inset-inline-end: 4px; top: 2px; min-width: 18px; height: 18px; padding: 0 5px; font-size: 11px; line-height: 18px; }
    :host([collapsed]) ul ul { display: none; }
    li { position: relative; }
    .rail { margin-top: 8px; }
    :host(:dir(rtl)) .rail neo-icon { transform: scaleX(-1); }
    .panel { gap: 4px; min-width: 200px; padding: 10px; }
    .panel .go { border-radius: 16px; }
    .panel .go.now { box-shadow: none; background: var(--neo-glass-hover); }
    .heading { padding: 4px 14px 6px; color: var(--neo-muted); font-size: 13px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; }
    @media (forced-colors: active) { nav { border: 1px solid CanvasText; } }
  `];

  /** The places. A place with children is a group that folds open. As an attribute it is JSON. */
  @property({ type: Array }) items: NeoNavItem[] = [];

  /** The value of the place shown now. */
  @property() value = '';

  /** Name for screen readers. */
  @property() label = '';

  /** Narrowed to a rail of icons. */
  @property({ type: Boolean, reflect: true }) collapsed = false;

  /** Shows a button that narrows it to a rail and widens it again. */
  @property({ type: Boolean, reflect: true }) collapsible = false;

  /** Without its raised card, for example inside a neo-drawer. */
  @property({ type: Boolean, reflect: true }) flat = false;

  /** The groups that are open. */
  @state() private opened = new Set<string>();

  /** The group whose places float beside the rail. */
  @state() private flyout: NeoNavItem | null = null;

  protected override willUpdate(changes: PropertyValues<this>): void {
    // The group of the current place opens on its own.
    if (changes.has('value') || changes.has('items')) {
      const group = this.items.find((item) => item.children?.length && holds(item, this.value));
      if (group && !this.opened.has(group.value)) this.opened = new Set([...this.opened, group.value]);
    }
  }

  #go(item: NeoNavItem, event: MouseEvent): void {
    const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
    if (navigate(this, item, event) && panel?.matches(':popover-open')) panel.hidePopover();
  }

  #fold(group: NeoNavItem, event: MouseEvent): void {
    if (this.collapsed) {
      void this.#fly(group, event.currentTarget as HTMLElement);
      return;
    }
    const opened = new Set(this.opened);
    if (opened.has(group.value)) opened.delete(group.value);
    else opened.add(group.value);
    this.opened = opened;
  }

  async #fly(group: NeoNavItem, from: HTMLElement): Promise<void> {
    const panel = this.renderRoot.querySelector<HTMLElement>('.panel')!;
    if (panel.matches(':popover-open') && this.flyout === group) {
      panel.hidePopover();
      return;
    }
    this.flyout = group;
    await this.updateComplete;
    if (!panel.matches(':popover-open')) panel.showPopover();
    placeBeside(panel, from, this.renderRoot.querySelector('nav')!);
    (panel.querySelector<HTMLElement>('.now') ?? panel.querySelector<HTMLElement>('.go'))?.focus();
  }

  #flown(event: ToggleEvent): void {
    if (event.newState !== 'closed') return;
    const back = this.renderRoot.querySelector<HTMLElement>('.group[aria-expanded=true]');
    const inside = (event.target as HTMLElement).contains((this.renderRoot as ShadowRoot).activeElement);
    this.flyout = null;
    if (inside) back?.focus();
  }

  #flyKey(event: KeyboardEvent): void {
    const links = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('.go')];
    const at = links.indexOf(event.target as HTMLElement);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    links.at(next % links.length)?.focus();
  }

  #rail(): void {
    this.collapsed = !this.collapsed;
    this.dispatchEvent(new CustomEvent<NeoToggleDetail>('neo-toggle', { detail: { open: !this.collapsed }, bubbles: true, composed: true }));
  }

  #place(item: NeoNavItem, inRail: boolean) {
    const content = html`${item.icon ? html`<neo-icon name=${item.icon}></neo-icon>` : nothing}<span class="label">${item.label}</span>${badge(item)}`;
    // In the rail the words are not shown, so they become the name, and a hint for the mouse.
    const named = inRail ? { label: item.badge ? `${item.label} ${item.badge}` : item.label, title: item.label } : {};
    return link(item, item.value === this.value, content, (event) => this.#go(item, event), named);
  }

  #group(group: NeoNavItem) {
    const open = this.collapsed ? this.flyout === group : this.opened.has(group.value);
    const current = holds(group, this.value);
    return html`<button type="button" class="go group ${current && (this.collapsed || !open) ? 'now' : ''}" aria-expanded=${String(open)}
        aria-label=${this.collapsed ? group.label : nothing} title=${this.collapsed ? group.label : nothing} @click=${(event: MouseEvent) => this.#fold(group, event)}>
        ${group.icon ? html`<neo-icon name=${group.icon}></neo-icon>` : nothing}<span class="label">${group.label}</span>${badge(group)}<neo-icon class="fold" name="down"></neo-icon>
      </button>
      ${this.opened.has(group.value) ? html`<ul>${group.children!.map((child) => html`<li>${this.#place(child, false)}</li>`)}</ul>` : nothing}`;
  }

  protected override render() {
    const flyout = this.flyout;
    return html`<nav aria-label=${this.label || nothing}>
      <slot name="header"></slot>
      <ul class="places">${this.items.map((item) => html`<li>${item.children?.length ? this.#group(item) : this.#place(item, this.collapsed)}</li>`)}</ul>
      <slot name="footer"></slot>
      ${this.collapsible ? html`<button type="button" class="go rail" aria-expanded=${String(!this.collapsed)}
        aria-label=${this.collapsed ? texts.expandSidebar : texts.collapseSidebar} title=${this.collapsed ? texts.expandSidebar : texts.collapseSidebar} @click=${this.#rail}>
        <neo-icon name=${this.collapsed ? 'right' : 'left'}></neo-icon>${this.collapsed ? nothing : html`<span class="label">${texts.collapseSidebar}</span>`}</button>` : nothing}
      <div class="panel glass" popover="auto" role="group" aria-label=${flyout?.label ?? nothing}
        @beforetoggle=${this.#flown} @keydown=${this.#flyKey}>
        ${flyout ? html`<div class="heading" aria-hidden="true">${flyout.label}</div>${flyout.children!.map((child) => this.#place(child, false))}` : nothing}
      </div>
    </nav>`;
  }
}

define('neo-sidebar', NeoSidebar);

declare global {
  interface HTMLElementTagNameMap { 'neo-sidebar': NeoSidebar }
}
