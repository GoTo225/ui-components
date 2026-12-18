import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import { leavesOf, ListKeys, tickOf, wordsOf, type NeoTreeNode } from './list.js';
import { NeoPickMany, pickStyles } from './pick.js';
import { base } from './styles.js';

/**
 * Any number out of groups, for example rooms on floors. A press on a group takes everything in it.
 *
 * @element neo-tree-select
 * @fires {Event} input - The user added or removed some
 * @fires {Event} change - The user added or removed some
 */
export class NeoTreeSelect extends NeoPickMany {
  static override styles = [base, ...pickStyles, css`
    .option { padding-inline-start: calc(14px + var(--deep) * 30px); }
    .option[aria-expanded] { padding-inline-end: 0; }
    .fold { display: grid; flex: none; place-items: center; width: 44px; height: 44px; margin-block: -6px; }
    .fold neo-icon { transition: transform var(--neo-move) var(--neo-ease); }
    [aria-expanded=false] > .fold neo-icon { transform: rotate(-90deg); }
    [aria-expanded=false] > .fold:dir(rtl) neo-icon { transform: rotate(90deg); }
  `];

  protected readonly kind = 'tree';

  /** The groups and what is in them: a list of { value, label, children }. Only what has no children can be a value. As an attribute it is JSON. */
  @property({ type: Array }) options: NeoTreeNode[] = [];

  /** The groups that are folded up. */
  @state() private folded = new Set<string>();

  #keys = new ListKeys((item) => item.click(), () => this.popup.close());

  /** A whole group goes by its own name. */
  protected get text(): string {
    const names = (nodes: NeoTreeNode[]): string[] => nodes.flatMap((node) => {
      if (leavesOf(node).every((one) => this.value.includes(one.value))) return [node.label];
      return node.children ? names(node.children) : [];
    });
    return this.say(names(this.options ?? []));
  }

  #flip(node: NeoTreeNode): void {
    const own = free(node).map((one) => one.value);
    const on = !own.every((value) => this.value.includes(value));
    this.choose(this.options.flatMap(leavesOf).map((one) => one.value).filter((value) => (own.includes(value) ? on : this.value.includes(value))));
  }

  #fold(value: string, shut: boolean): void {
    const folded = new Set(this.folded);
    if (shut) folded.add(value);
    else folded.delete(value);
    this.folded = folded;
  }

  protected onKey(event: KeyboardEvent): void {
    const item = event.target as HTMLElement;
    const open = item.getAttribute('aria-expanded');
    const rtl = getComputedStyle(this).direction === 'rtl';
    const way = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key];
    if (!way) { this.#keys.press(event, this.items); return; }
    event.preventDefault();
    const { items } = this;
    const at = items.indexOf(item);
    const deep = (one: HTMLElement) => Number(one.getAttribute('aria-level'));
    if (way > 0 && open === 'false') this.#fold(item.dataset['value']!, false);
    else if (way > 0 && open === 'true') items[at + 1]?.focus();
    else if (way < 0 && open === 'true') this.#fold(item.dataset['value']!, true);
    else if (way < 0) items.slice(0, at).reverse().find((one) => deep(one) < deep(item))?.focus();
  }

  #rows(nodes: NeoTreeNode[], level = 1, off = false): unknown[] {
    return nodes.map((node, i) => {
      const own = leavesOf(node);
      const chosen = own.filter((one) => this.value.includes(one.value)).length;
      const all = chosen > 0 && chosen === own.length;
      const group = !!node.children?.length;
      const shut = this.folded.has(node.value);
      const disabled = off || !!node.disabled || !free(node).length;
      return html`<div class="option" role="treeitem" tabindex="-1" data-value=${node.value} aria-level=${level} aria-posinset=${i + 1} aria-setsize=${nodes.length}
        aria-checked=${all ? 'true' : chosen ? 'mixed' : 'false'} aria-expanded=${group ? String(!shut) : nothing} aria-disabled=${disabled} style=${styleMap({ '--deep': String(level - 1) })}
        @click=${() => { if (!disabled) this.#flip(node); }}>${tickOf(all, !all && chosen > 0)}${wordsOf(node)}${group ? html`<i class="fold" aria-hidden="true" @click=${(event: Event) => { event.stopPropagation(); this.#fold(node.value, !shut); }}><neo-icon name="down"></neo-icon></i>` : nothing}</div>
        ${group && !shut ? this.#rows(node.children!, level + 1, disabled) : nothing}`;
    });
  }

  protected surface() { return this.#rows(this.options); }
}

/** What a press on it may change. */
const free = (node: NeoTreeNode): NeoTreeNode[] => (node.disabled ? [] : node.children?.length ? node.children.flatMap(free) : [node]);

define('neo-tree-select', NeoTreeSelect);

declare global {
  interface HTMLElementTagNameMap { 'neo-tree-select': NeoTreeSelect }
}
