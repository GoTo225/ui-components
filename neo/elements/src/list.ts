import { css, html, nothing } from 'lit';

/** One choice. A plain string is both the value and the label. */
export type NeoOption = string | {
  value: string;
  label: string;
  /** A second, quieter line. Lists show it, short buttons do not. */
  note?: string;
  /** An icon name, for choices that show one, such as neo-segmented. */
  icon?: string;
  disabled?: boolean;
};

export interface Option { value: string; label: string; note?: string; icon?: string; disabled: boolean }

export const optionOf = (option: NeoOption): Option =>
  typeof option === 'string' ? { value: option, label: option, disabled: false } : { disabled: false, ...option };

/** A choice that can hold others, for example a floor with its rooms. Every value exists once. */
export interface NeoTreeNode {
  value: string;
  label: string;
  note?: string;
  /** An icon name, for trees that show one, such as neo-tree. */
  icon?: string;
  disabled?: boolean;
  children?: NeoTreeNode[];
}

/** What can be chosen in the end: everything without something below it. */
export const leavesOf = (node: NeoTreeNode): NeoTreeNode[] => (node.children?.length ? node.children.flatMap(leavesOf) : [node]);

/** Compares texts without capitals and accents. */
export const plain = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** Entries of a list on glass. */
export const listStyles = css`
  .panel { gap: 4px; padding: 10px; max-width: calc(100vw - 16px); }
  .option {
    display: flex;
    flex: none;
    align-items: center;
    gap: 12px;
    min-height: 44px;
    padding: 6px 14px;
    border-radius: 16px;
    outline: none;
    font-weight: 600;
    line-height: 1.3;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    transition: background-color var(--neo-close), transform var(--neo-move) var(--neo-ease);
  }
  .option small { display: block; color: var(--neo-muted); font-size: 14px; font-weight: 500; }
  .option > span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .option > .mark { visibility: hidden; }
  .option[aria-selected=true] > .mark { visibility: visible; }
  @media (hover: hover) { .option:hover { background: var(--neo-glass-hover); } }
  .option:focus-visible { background: var(--neo-glass-hover); outline: 3px solid var(--neo-accent); outline-offset: -3px; }
  .option:active { transform: scale(.985); transition-duration: var(--neo-press); }
  .option[aria-disabled=true] { opacity: .55; background: none; transform: none; cursor: not-allowed; }
  /* For more than one: a box that takes a tick. */
  .tick { position: relative; flex: none; width: 26px; height: 26px; border: 1px solid var(--neo-edge); border-radius: 8px; box-shadow: var(--neo-sunk-1); color: var(--neo-on-accent); transition: background-color var(--neo-press); }
  .tick neo-icon { position: absolute; inset: 2px; opacity: 0; transform: scale(.5); transition: transform var(--neo-move) var(--neo-pop), opacity var(--neo-press); }
  .tick.on { border-color: var(--neo-accent); background: var(--neo-accent); box-shadow: none; }
  .tick.on neo-icon { opacity: 1; transform: none; }
  @media (forced-colors: active) { .tick.on { forced-color-adjust: none; background: Highlight; color: HighlightText; } }
`;

/** What an entry says. */
export const wordsOf = (one: { label: string; note?: string }) => html`<span>${one.label}${one.note ? html`<small>${one.note}</small>` : nothing}</span>`;

/** The box in front of an entry: empty, ticked, or partly. */
export const tickOf = (on: boolean, some = false) => html`<i class="tick ${on || some ? 'on' : ''}" aria-hidden="true"><neo-icon name=${some ? 'minus' : 'check'}></neo-icon></i>`;

/** Moves through a list with the keys, also by typing the start of a word. The focus is on the entry itself. */
export class ListKeys {
  #typed = '';
  #typedAt = 0;

  constructor(private readonly choose: (item: HTMLElement) => void, private readonly leave?: () => void) {}

  /** True if the key meant the list. */
  press(event: KeyboardEvent, items: HTMLElement[]): boolean {
    const at = items.indexOf(event.target as HTMLElement);
    const go = (to: number) => items.at(Math.max(0, Math.min(items.length - 1, to)))?.focus();
    const choose = () => { if (!event.repeat && at >= 0) this.choose(items[at]!); };
    switch (event.key) {
      case 'ArrowDown': go(at + 1); break;
      case 'ArrowUp': go(at - 1); break;
      case 'PageDown': go(at + 8); break;
      case 'PageUp': go(at - 8); break;
      case 'Home': go(0); break;
      case 'End': go(items.length - 1); break;
      case 'Enter': choose(); break;
      case ' ': if (this.#typing) this.#type(' ', items, at); else choose(); break;
      case 'Escape':
        if (!this.leave) return false;
        this.leave();
        break;
      // Focus is back on the field, and the browser moves it on from there.
      case 'Tab': this.leave?.(); return false;
      default:
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return false;
        this.#type(event.key, items, at);
    }
    event.preventDefault();
    event.stopPropagation();
    return true;
  }

  get #typing(): boolean { return this.#typed !== '' && performance.now() - this.#typedAt < 500; }

  /** Typing jumps to the entry that starts with it. One letter again and again steps through. */
  #type(key: string, items: HTMLElement[], at: number): void {
    this.#typed = (this.#typing ? this.#typed : '') + key.toLowerCase();
    this.#typedAt = performance.now();
    const same = [...this.#typed].every((letter) => letter === this.#typed[0]);
    const text = same ? this.#typed[0]! : this.#typed;
    const from = same ? at + 1 : Math.max(at, 0);
    [...items.slice(from), ...items.slice(0, from)].find((item) => item.textContent!.trim().toLowerCase().startsWith(text))?.focus();
  }
}
