import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { define } from './define.js';
import './icon.js';
import { ListKeys, type NeoTreeNode } from './list.js';
import { base } from './styles.js';

/** A group of a tree was opened or closed. */
export interface NeoExpandDetail { value: string; open: boolean }

/** The way from the top down to a value: the values of the groups on it. */
const pathTo = (nodes: NeoTreeNode[], value: string, above: string[] = []): string[] | undefined => {
  for (const node of nodes) {
    if (node.value === value) return above;
    const below = node.children?.length ? pathTo(node.children, value, [...above, node.value]) : undefined;
    if (below) return below;
  }
  return undefined;
};

/**
 * Things inside other things, such as the floors, rooms and devices of a house. Groups fold open and shut.
 * One entry is the current one, groups included. The groups on the way to it open by themselves.
 *
 * @element neo-tree
 * @fires {Event} change - The user chose another entry
 * @fires {CustomEvent<NeoExpandDetail>} neo-expand - The user opened or closed a group
 */
export class NeoTree extends LitElement {
  static override styles = [base, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.3; }
    [role=tree] { display: flex; flex-direction: column; gap: 2px; padding: 4px; }
    .item {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 44px;
      padding: 4px 14px 4px calc(4px + var(--deep) * 26px);
      border-radius: 14px;
      outline: none;
      font-weight: 600;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      transition: box-shadow var(--neo-move) var(--neo-ease), color var(--neo-close), transform var(--neo-move) var(--neo-ease);
    }
    .item:dir(rtl) { padding: 4px calc(4px + var(--deep) * 26px) 4px 14px; }
    @media (hover: hover) { .item:hover:not([aria-selected=true]) { box-shadow: var(--neo-raised-1); } }
    .item:active { transform: scale(.985); transition-duration: var(--neo-press); }
    .item[aria-selected=true] { box-shadow: var(--neo-sunk-1); color: var(--neo-accent); }
    .item:focus-visible { outline: 3px solid var(--neo-accent); outline-offset: -3px; }
    .item[aria-disabled=true] { opacity: .55; box-shadow: none; transform: none; cursor: not-allowed; }
    .words { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    small { display: block; color: var(--neo-muted); font-size: 14px; font-weight: 500; }
    .fold { display: grid; flex: none; place-items: center; width: 32px; height: 36px; margin-inline-end: -6px; color: var(--neo-muted); }
    .fold neo-icon { width: 18px; height: 18px; transition: transform var(--neo-move) var(--neo-ease); }
    .fold:dir(rtl) neo-icon { transform: scaleX(-1); }
    [aria-expanded=true] > .fold neo-icon { transform: rotate(90deg); }
    /* A group slides open; its entries keep room for their shadows. */
    .group { display: grid; grid-template-rows: 1fr; margin: -4px -6px; transition: grid-template-rows var(--neo-move) var(--neo-ease), visibility 0s; }
    .group > div { display: flex; flex-direction: column; gap: 2px; min-height: 0; padding: 4px 6px; overflow: hidden; }
    .group.shut { grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows var(--neo-move) var(--neo-ease), visibility 0s var(--neo-move); }
    @media (forced-colors: active) { .item[aria-selected=true] { forced-color-adjust: none; background: Highlight; color: HighlightText; } }
  `];

  /** The entries and what is in them: a list of { value, label, note, icon, children }. As an attribute it is JSON. */
  @property({ type: Array }) items: NeoTreeNode[] = [];

  /** The value of the current entry. */
  @property() value = '';

  /** The values of the open groups. */
  @property({ type: Array }) expanded: string[] = [];

  /** Name for screen readers. */
  @property() label = '';

  /** The entry the keys are on, if it is not the current one. */
  @state() private focused = '';

  #keys = new ListKeys((item) => this.#pick(item.dataset['value']!));

  protected override willUpdate(changed: Map<string, unknown>): void {
    if (!changed.has('value') && !changed.has('items')) return;
    const above = pathTo(this.items, this.value) ?? [];
    const missing = above.filter((one) => !this.expanded.includes(one));
    if (missing.length) this.expanded = [...this.expanded, ...missing];
  }

  get #rows(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('.item')].filter((item) => !item.closest('.shut'));
  }

  #find(value: string, nodes = this.items): NeoTreeNode | undefined {
    for (const node of nodes) {
      if (node.value === value) return node;
      const below = node.children && this.#find(value, node.children);
      if (below) return below;
    }
    return undefined;
  }

  #pick(value: string): void {
    const node = this.#find(value);
    if (!node || node.disabled || value === this.value) return;
    this.value = value;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #toggle(value: string, open: boolean): void {
    if (this.expanded.includes(value) === open) return;
    this.expanded = open ? [...this.expanded, value] : this.expanded.filter((one) => one !== value);
    this.dispatchEvent(new CustomEvent<NeoExpandDetail>('neo-expand', { detail: { value, open }, bubbles: true }));
    // The keys must not stay inside a group that closes.
    const inside = this.renderRoot.querySelector(`[data-group="${CSS.escape(value)}"]`)?.contains(this.shadowRoot!.activeElement);
    if (!open && inside) this.#item(value)?.focus();
  }

  #item(value: string): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(`.item[data-value="${CSS.escape(value)}"]`);
  }

  #click(node: NeoTreeNode): void {
    if (node.disabled) return;
    const group = !!node.children?.length;
    const open = this.expanded.includes(node.value);
    if (group && (!open || node.value === this.value)) this.#toggle(node.value, !open);
    this.#pick(node.value);
  }

  #key(event: KeyboardEvent): void {
    const item = event.target as HTMLElement;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const way = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key];
    const rows = this.#rows;
    if (!way) { this.#keys.press(event, rows); return; }
    event.preventDefault();
    const value = item.dataset['value']!;
    const open = item.getAttribute('aria-expanded');
    const at = rows.indexOf(item);
    const deep = (one: HTMLElement) => Number(one.getAttribute('aria-level'));
    if (way > 0 && open === 'false') this.#toggle(value, true);
    else if (way > 0 && open === 'true') rows[at + 1]?.focus();
    else if (way < 0 && open === 'true') this.#toggle(value, false);
    else if (way < 0) rows.slice(0, at).reverse().find((one) => deep(one) < deep(item))?.focus();
  }

  /** The one entry the Tab key reaches: the focused, else the current, else the first. */
  #stop(): string {
    const seen = (value: string) => value && this.#find(value) && (pathTo(this.items, value) ?? []).every((one) => this.expanded.includes(one));
    return [this.focused, this.value].find(seen) || (this.items[0]?.value ?? '');
  }

  #tree(nodes: NeoTreeNode[], stop: string, level = 1): unknown {
    return nodes.map((node, i) => {
      const group = !!node.children?.length;
      const open = group && this.expanded.includes(node.value);
      return html`<div class="item" role="treeitem" data-value=${node.value} tabindex=${node.value === stop ? 0 : -1} style="--deep: ${level - 1}"
          aria-level=${level} aria-posinset=${i + 1} aria-setsize=${nodes.length} aria-selected=${node.value === this.value ? 'true' : 'false'}
          aria-expanded=${group ? String(open) : nothing} aria-disabled=${node.disabled ? 'true' : nothing}
          @click=${() => this.#click(node)} @focus=${() => { this.focused = node.value; }}>
          <span class="fold" aria-hidden="true" @click=${(event: Event) => { if (!group) return; event.stopPropagation(); this.#toggle(node.value, !open); }}>${group ? html`<neo-icon name="right"></neo-icon>` : nothing}</span>
          ${node.icon ? html`<neo-icon name=${node.icon}></neo-icon>` : nothing}
          <span class="words">${node.label}${node.note ? html`<small>${node.note}</small>` : nothing}</span>
        </div>
        ${group ? html`<div class="group ${open ? '' : 'shut'}" role="group" data-group=${node.value}><div>${this.#tree(node.children!, stop, level + 1)}</div></div>` : nothing}`;
    });
  }

  protected override render() {
    return html`<div role="tree" aria-label=${this.label || nothing} @keydown=${this.#key}>${this.#tree(this.items, this.#stop())}</div>`;
  }
}

define('neo-tree', NeoTree);

declare global {
  interface HTMLElementTagNameMap { 'neo-tree': NeoTree }
}
