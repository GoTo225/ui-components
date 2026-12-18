import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { define } from './define.js';
import { ListKeys, wordsOf, type NeoTreeNode } from './list.js';
import { NeoPick, pickStyles } from './pick.js';
import { base } from './styles.js';

/**
 * One out of groups, step by step: first the floor, then the room. Each step opens beside the last one.
 *
 * @element neo-cascade-select
 * @fires {Event} input - The user chose another one
 * @fires {Event} change - The user chose another one
 */
export class NeoCascadeSelect extends NeoPick {
  static override styles = [base, ...pickStyles, css`
    .panel { flex-direction: row; gap: 0; scroll-snap-type: x proximity; }
    .column { flex: 1 0 150px; max-width: 260px; display: flex; flex-direction: column; gap: 4px; min-width: 0; overflow-y: auto; scroll-snap-align: end; transition: opacity var(--neo-move), transform var(--neo-move) var(--neo-ease); }
    .column + .column { margin-inline-start: 10px; padding-inline-start: 10px; border-inline-start: 1px solid var(--neo-shade); }
    @starting-style { .column + .column { opacity: 0; transform: translateX(-8px); } }
    .option[aria-expanded=true], .option[aria-selected=true] { background: var(--neo-glass-hover); }
    .option[aria-selected=true] .mark { visibility: visible; }
    .next:dir(rtl) { transform: scaleX(-1); }
  `];

  protected readonly kind = 'tree';

  #value = '';

  /** The chosen value. The attribute is the starting value. */
  @property()
  get value(): string { return this.#value; }
  set value(next: string) {
    const old = this.#value;
    this.#value = String(next ?? '');
    this.requestUpdate('value', old);
  }

  /** The steps: a list of { value, label, children }. Only what has no children can be chosen. As an attribute it is JSON. */
  @property({ type: Array }) options: NeoTreeNode[] = [];

  /** Which groups are open, from the first step on. */
  @state() private path: string[] = [];

  #keys = new ListKeys((item) => { if (item.hasAttribute('aria-expanded')) this.#enter(item); else item.click(); }, () => this.popup.close());

  protected override get formValue(): string { return this.#value; }
  protected override restore(state: string | null): void { this.value = state ?? this.getAttribute('value') ?? ''; }

  /** From the first step down to what is chosen. */
  get #way(): NeoTreeNode[] {
    const find = (nodes: NeoTreeNode[]): NeoTreeNode[] => {
      for (const node of nodes) {
        if (!node.children?.length) { if (node.value === this.#value) return [node]; continue; }
        const below = find(node.children);
        if (below.length) return [node, ...below];
      }
      return [];
    };
    return find(this.options ?? []);
  }

  protected get text(): string { return this.#way.map((node) => node.label).join(' / '); }

  protected override begin(): void { this.path = this.#way.slice(0, -1).map((node) => node.value); }

  async #open(node: NeoTreeNode, step: number): Promise<void> {
    this.path = [...this.path.slice(0, step), node.value];
    await this.updateComplete;
    this.popup.place();
    this.renderRoot.querySelector('.column:last-child')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  async #enter(item: HTMLElement): Promise<void> {
    item.click();
    await this.updateComplete;
    item.closest('.column')!.nextElementSibling?.querySelector<HTMLElement>('.option:not([aria-disabled=true])')?.focus();
  }

  #pick(value: string): void {
    this.popup.close();
    if (value === this.#value) return;
    this.value = value;
    this.tell('input', 'change');
  }

  protected onKey(event: KeyboardEvent): void {
    const item = event.target as HTMLElement;
    const column = item.closest('.column');
    const rtl = getComputedStyle(this).direction === 'rtl';
    const way = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key];
    if (!way || !column) { this.#keys.press(event, [...(column ?? this.renderRoot).querySelectorAll<HTMLElement>('.option:not([aria-disabled=true])')]); return; }
    event.preventDefault();
    if (way > 0 && item.hasAttribute('aria-expanded')) void this.#enter(item);
    if (way < 0) column.previousElementSibling?.querySelector<HTMLElement>('[aria-expanded=true]')?.focus();
  }

  protected surface() {
    const columns = [this.options];
    for (const value of this.path) {
      const next = columns.at(-1)!.find((node) => node.value === value)?.children;
      if (next) columns.push(next);
    }
    return columns.map((nodes, step) => html`<div class="column" role="group">${nodes.map((node) => {
      const group = !!node.children?.length;
      return html`<div class="option" role="treeitem" tabindex="-1" aria-level=${step + 1} aria-expanded=${group ? String(this.path[step] === node.value) : nothing} aria-selected=${group ? nothing : String(node.value === this.#value)} aria-disabled=${!!node.disabled}
        @click=${() => { if (node.disabled) return; if (group) void this.#open(node, step); else this.#pick(node.value); }}>${wordsOf(node)}<neo-icon class=${group ? 'next' : 'mark'} name=${group ? 'right' : 'check'}></neo-icon></div>`;
    })}</div>`);
  }
}

define('neo-cascade-select', NeoCascadeSelect);

declare global {
  interface HTMLElementTagNameMap { 'neo-cascade-select': NeoCascadeSelect }
}
