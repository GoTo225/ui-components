import { css, html, nothing, type TemplateResult } from 'lit';
import { place, placeBeside } from './float.js';
import './icon.js';

/** One entry of a menubar or a tiered menu. With children it opens a menu of its own. */
export interface NeoMenuEntry {
  /** Tells the neo-select event which entry was chosen. Entries with children need none. */
  value?: string;
  label: string;
  /** An icon name. */
  icon?: string;
  /** Shown at the end, such as Ctrl+S. The app listens for the keys itself. */
  shortcut?: string;
  disabled?: boolean;
  /** For something that cannot be undone. */
  danger?: boolean;
  /** A line above it, to start a new group. */
  divided?: boolean;
  children?: NeoMenuEntry[];
}

export interface NeoEntryDetail {
  value: string;
  entry: NeoMenuEntry;
}

interface Options {
  /** The entries of the first tier. */
  entries: () => NeoMenuEntry[];
  /** An entry without children was chosen. */
  choose: (entry: NeoMenuEntry, from: HTMLElement) => void;
  /** Escape or Tab on the first tier of a popup menu. */
  leave?: (key: 'Escape' | 'Tab') => void;
}

const isPanel = (node: EventTarget): node is HTMLElement => node instanceof HTMLElement && (node.classList.contains('panel') || node.classList.contains('bar'));
const isEntry = (node: EventTarget): node is HTMLElement => node instanceof HTMLElement && node.classList.contains('entry');

/**
 * Menus inside menus, of glass. Each submenu is a popover inside the entry it belongs to, so the browser keeps the
 * whole chain open, closes it with a press outside, and the parts above a closed one with it.
 * Beside its entry where there is room; on a phone it lies over the menu it came from, with a way back at the top.
 * The first tier is a popover panel (a tiered menu) or a bar (a menubar): give it the class panel or bar.
 */
export class Tiers {
  #timer = 0;
  #wasOpen: Element | null = null;

  constructor(private readonly options: Options) {}

  /** The entries of one tier. */
  entries(list: NeoMenuEntry[], path = '', bar = false): TemplateResult {
    return html`${list.map((entry, i) => {
      const at = path ? `${path}.${i}` : String(i);
      const sub = !!entry.children?.length;
      // As in the menus of the WAI-ARIA guide: the entry and its submenu side by side in an item that is no more than a box.
      return html`${entry.divided && !bar ? html`<hr>` : nothing}<div class="item" role="none"><div class="entry ${entry.danger ? 'danger' : ''}" role="menuitem" tabindex="-1" data-path=${at}
        aria-disabled=${entry.disabled ? 'true' : nothing} aria-haspopup=${sub ? 'menu' : nothing} aria-expanded=${sub ? 'false' : nothing}>
        ${entry.icon ? html`<neo-icon name=${entry.icon}></neo-icon>` : nothing}<span class="label">${entry.label}</span>
        ${entry.shortcut && !bar ? html`<kbd aria-hidden="true">${entry.shortcut}</kbd>` : nothing}
        ${sub ? html`<neo-icon class="more" name=${bar ? 'down' : 'right'}></neo-icon>` : nothing}
      </div>${sub ? html`<div class="panel glass sub" popover="auto" role="menu" aria-label=${entry.label} @beforetoggle=${this.#toggled}>
          <div class="item" role="none"><div class="entry back" role="menuitem" tabindex="-1"><neo-icon name="left"></neo-icon><span class="label">${entry.label}</span></div></div>
          ${this.entries(entry.children!, at)}</div>` : nothing}</div>`;
    })}`;
  }

  /** The tier an entry is in: a panel or the bar. */
  #tierOf = (entry: Element): HTMLElement => entry.parentElement!.parentElement!;
  #subOf = (entry: Element): HTMLElement | null => {
    const next = entry.nextElementSibling;
    return next instanceof HTMLElement && next.classList.contains('panel') ? next : null;
  };
  /** The entry a submenu belongs to; none for the first tier. */
  #ownerOf = (tier: Element): HTMLElement | null => {
    const before = tier.previousElementSibling;
    return before && isEntry(before) ? before : null;
  };
  /** The entry of the bar that a chain of menus starts from. */
  #topOf = (entry: Element): HTMLElement | null => (entry.closest('.bar > .item')?.firstElementChild as HTMLElement | null) ?? null;
  #isBar = (tier: Element): boolean => tier.classList.contains('bar');
  #isOpen = (panel: Element | null): boolean => !!panel?.matches(':popover-open');

  /** The entries one can go to in a tier. */
  #entriesIn(tier: Element): HTMLElement[] {
    return [...tier.children].map((child) => child.firstElementChild).filter((child): child is HTMLElement =>
      !!child && isEntry(child) && child.getAttribute('aria-disabled') !== 'true' && (!child.classList.contains('back') || tier.classList.contains('drill')));
  }

  /** The entry an event happened on. Not the entry that holds the submenu it happened in. */
  #entryOf(event: Event): HTMLElement | null {
    for (const node of event.composedPath()) {
      if (isEntry(node)) return node;
      if (isPanel(node)) return null;
    }
    return null;
  }

  #dataOf(entry: HTMLElement): NeoMenuEntry | undefined {
    let list = this.options.entries();
    let found: NeoMenuEntry | undefined;
    for (const step of entry.dataset['path']!.split('.')) {
      found = list[Number(step)];
      list = found?.children ?? [];
    }
    return found;
  }

  /** Opens the submenu of an entry, closing any other one of its tier. */
  open(entry: HTMLElement, focus: 'first' | 'last' | null = null): void {
    const sub = this.#subOf(entry);
    if (!sub) return;
    const tier = this.#tierOf(entry);
    for (const other of this.#entriesIn(tier)) if (other !== entry) this.shut(this.#subOf(other));
    if (!this.#isOpen(sub)) {
      sub.showPopover();
      if (this.#isBar(tier)) place(sub, entry);
      else sub.classList.toggle('drill', !placeBeside(sub, entry, tier));
    }
    entry.setAttribute('aria-expanded', 'true');
    const entries = this.#entriesIn(sub).filter((one) => !one.classList.contains('back'));
    if (focus) (focus === 'first' ? entries[0] : entries.at(-1))?.focus({ preventScroll: true });
  }

  shut(panel: HTMLElement | null): void {
    if (this.#isOpen(panel)) panel!.hidePopover();
  }

  /** Closes every submenu below a first tier. */
  shutAll(root: Element): void {
    for (const entry of this.#entriesIn(root)) this.shut(this.#subOf(entry));
  }

  /** Whether a submenu of the first tier is open. */
  anyOpen(root: Element): boolean {
    return this.#entriesIn(root).some((entry) => this.#isOpen(this.#subOf(entry)));
  }

  // A submenu closes: by us, or by the browser after a press outside. Focus inside goes back to its entry.
  readonly #toggled = (event: ToggleEvent): void => {
    if (event.newState !== 'closed') return;
    const panel = event.target as HTMLElement;
    const owner = this.#ownerOf(panel);
    owner?.setAttribute('aria-expanded', 'false');
    const focused = (panel.getRootNode() as ShadowRoot).activeElement;
    if (owner && focused && panel.contains(focused)) owner.focus({ preventScroll: true });
  };

  /** From a submenu of the menubar to the next menu of the bar. */
  #across(entry: HTMLElement, by: 1 | -1): boolean {
    const top = this.#topOf(entry);
    if (!top) return false;
    const tops = this.#entriesIn(this.#tierOf(top));
    const next = tops.at((tops.indexOf(top) + by) % tops.length)!;
    this.shut(this.#subOf(top));
    next.focus({ preventScroll: true });
    this.open(next, 'first');
    return true;
  }

  readonly onKey = (event: KeyboardEvent): void => {
    const entry = this.#entryOf(event);
    if (!entry) return;
    const tier = this.#tierOf(entry);
    const bar = this.#isBar(tier);
    const owner = this.#ownerOf(tier);
    const rtl = getComputedStyle(entry).direction === 'rtl';
    const key = rtl ? ({ ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' } as Record<string, string>)[event.key] ?? event.key : event.key;
    const entries = this.#entriesIn(tier);
    const at = entries.indexOf(entry);
    const go = (index: number): HTMLElement | undefined => {
      const next = entries.at(index % entries.length);
      next?.focus({ preventScroll: true });
      return next;
    };
    // In the bar: along it. Where a menu was open, the next one opens too.
    const along = (index: number): void => {
      const open = this.anyOpen(tier);
      const next = go(index);
      if (next && open) {
        this.shutAll(tier);
        this.open(next);
      }
    };
    switch (key) {
      case 'ArrowDown':
        if (bar) this.open(entry, 'first');
        else go(at + 1);
        break;
      case 'ArrowUp':
        if (bar) this.open(entry, 'last');
        else go(at < 0 ? -1 : at - 1);
        break;
      case 'ArrowRight':
        if (bar) along(at + 1);
        else if (this.#subOf(entry)) this.open(entry, 'first');
        else this.#across(entry, 1);
        break;
      case 'ArrowLeft':
        if (bar) along(at - 1);
        else if (owner && !this.#isBar(this.#tierOf(owner))) { this.shut(tier); owner.focus({ preventScroll: true }); }
        else this.#across(entry, -1);
        break;
      case 'Home': bar ? along(0) : go(0); break;
      case 'End': bar ? along(-1) : go(-1); break;
      case 'Enter':
      case ' ':
        if (!event.repeat) this.activate(entry, true);
        break;
      case 'Escape':
        if (owner) { this.shut(tier); owner.focus({ preventScroll: true }); }
        else this.options.leave?.('Escape');
        break;
      case 'Tab': {
        // The focus moves on from where it is, so it first goes back to the start of the chain.
        const top = this.#topOf(entry);
        if (top) { this.shutAll(this.#tierOf(top)); top.focus({ preventScroll: true }); }
        else this.options.leave?.('Tab');
        return;
      }
      default: {
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
        // Typing a letter goes to the next entry that starts with it.
        const letter = event.key.toLowerCase();
        const rest = [...entries.slice(at + 1), ...entries.slice(0, at + 1)];
        rest.find((one) => one.querySelector('.label')?.textContent?.trim().toLowerCase().startsWith(letter))?.focus({ preventScroll: true });
      }
    }
    event.preventDefault();
    event.stopPropagation();
  };

  /** The entry of the bar a chain of menus starts from, if it is a menubar. */
  topOf(entry: Element): HTMLElement | null { return this.#topOf(entry); }

  /** Chooses an entry, or opens its submenu. */
  activate(entry: HTMLElement, byKey = false): void {
    if (entry.getAttribute('aria-disabled') === 'true') return;
    if (entry.classList.contains('back')) {
      const tier = this.#tierOf(entry);
      this.shut(tier);
      this.#ownerOf(tier)?.focus({ preventScroll: true });
      return;
    }
    const sub = this.#subOf(entry);
    if (sub) {
      // The press already closed it: then the tap meant to close it.
      if (this.#wasOpen === sub) this.#wasOpen = null;
      else if (this.#isOpen(sub)) this.shut(sub);
      else this.open(entry, byKey ? 'first' : null);
      return;
    }
    const data = this.#dataOf(entry);
    if (data) this.options.choose(data, entry);
  }

  readonly onDown = (event: PointerEvent): void => {
    const entry = this.#entryOf(event);
    const sub = entry && this.#subOf(entry);
    this.#wasOpen = sub && this.#isOpen(sub) ? sub : null;
  };

  readonly onClick = (event: MouseEvent): void => {
    const entry = this.#entryOf(event);
    if (entry) this.activate(entry, event.detail === 0);
    this.#wasOpen = null;
  };

  /** With a mouse, resting on an entry opens its submenu. In the bar, only once a menu is open. */
  readonly onOver = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') return;
    const entry = this.#entryOf(event);
    if (!entry || entry.classList.contains('back')) return;
    clearTimeout(this.#timer);
    const tier = this.#tierOf(entry);
    if (this.#isBar(tier)) {
      if (this.anyOpen(tier) && !this.#isOpen(this.#subOf(entry))) {
        entry.focus({ preventScroll: true });
        this.open(entry);
      }
      return;
    }
    if (entry.getAttribute('aria-disabled') !== 'true') entry.focus({ preventScroll: true });
    this.#timer = window.setTimeout(() => {
      if (entry.getAttribute('aria-disabled') === 'true') return;
      for (const other of this.#entriesIn(tier)) if (other !== entry) this.shut(this.#subOf(other));
      // A submenu that lay over its menu opens only on a press: after the way back, the pointer rests on its entry.
      const sub = this.#subOf(entry);
      if (sub && !sub.classList.contains('drill')) this.open(entry);
    }, 160);
  };
}

/** Entries on glass, as in neo-menu. */
export const tierStyles = css`
  .panel { gap: 4px; min-width: 200px; max-width: min(340px, calc(100vw - 16px)); padding: 10px; }
  .sub { --from: 0px; }
  .item { display: contents; }
  .entry {
    position: relative;
    display: flex;
    flex: none;
    align-items: center;
    gap: 14px;
    min-height: 44px;
    padding: 0 14px;
    border-radius: 16px;
    outline: none;
    color: var(--neo-ink);
    font-size: 16px;
    font-weight: 600;
    line-height: 1.3;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    transition: background-color var(--neo-close), transform var(--neo-move) var(--neo-ease);
  }
  .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .entry > neo-icon { flex: none; }
  .entry[aria-expanded=true], .entry:focus-visible { background: var(--neo-glass-hover); }
  @media (hover: hover) { .entry:hover { background: var(--neo-glass-hover); } }
  .entry:focus-visible { outline: 3px solid var(--neo-accent); outline-offset: -3px; }
  .entry:not([aria-haspopup]):active { transform: scale(.975); transition-duration: var(--neo-press); }
  .entry[aria-disabled=true] { opacity: .55; background: none; cursor: not-allowed; }
  /* Coloured text is hard to read on glass, so only the icon turns red. */
  .danger > neo-icon:first-child { color: var(--neo-danger); }
  kbd { flex: none; margin-inline-start: 12px; color: var(--neo-muted); font: inherit; font-size: 13px; font-weight: 600; opacity: .75; }
  .more { margin-inline-end: -4px; opacity: .7; }
  :host(:dir(rtl)) .panel .more, :host(:dir(rtl)) .back neo-icon { transform: scaleX(-1); }
  .back { display: none; }
  .drill > .item > .back { display: flex; margin-bottom: 4px; font-weight: 800; }
  hr { flex: none; width: auto; height: 1px; margin: 4px 14px; border: 0; background: var(--neo-shade); }
`;
