import { css, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { define } from './define.js';
import './icon.js';
import { plain } from './list.js';
import { NeoOverlay } from './overlay.js';
import { texts } from './texts.js';

/** One thing the command palette can do. */
export interface NeoCommand {
  value: string;
  label: string;
  /** The heading it is listed under, such as Rooms or Scenes. */
  group?: string;
  /** An icon name. */
  icon?: string;
  /** Shown at the end, such as Ctrl+L. The app listens for the keys itself. */
  shortcut?: string;
  /** Other words it is found by, such as "lamp" for Lights off. */
  keywords?: string;
  disabled?: boolean;
}

export interface NeoCommandDetail {
  value: string;
  command: NeoCommand;
}

/**
 * Finds and runs a command by typing a few letters of it: a search field over a list, on glass in the upper part
 * of the page. The arrow keys go through the list and Enter runs the one marked. With hotkey set, Ctrl or ⌘ and
 * that key open it from anywhere on the page.
 *
 * @element neo-command-palette
 * @fires {CustomEvent<NeoCommandDetail>} neo-select - A command was chosen. Cancel it to keep the palette open.
 * @fires {CustomEvent<void>} neo-open - It opened
 * @fires {CustomEvent<void>} neo-close - It closed
 */
export class NeoCommandPalette extends NeoOverlay {
  static override styles = [NeoOverlay.styles, css`
    dialog {
      position: fixed;
      inset: 0;
      width: min(600px, calc(100vw - 24px));
      height: fit-content;
      max-height: min(560px, calc(100dvh - 2 * min(12vh, 96px)));
      margin: min(12vh, 96px) auto auto;
      padding: 10px;
      transform: translateY(-8px) scale(.97);
    }
    @starting-style { dialog[open] { transform: translateY(-8px) scale(.97); } }
    .search { display: flex; flex: none; align-items: center; gap: 12px; padding: 4px 4px 4px 16px; border-radius: 20px; box-shadow: var(--neo-sunk-1); }
    .search neo-icon { flex: none; color: var(--neo-muted); }
    input {
      flex: 1;
      min-width: 0;
      height: 48px;
      border: 0;
      outline: none;
      background: none;
      color: inherit;
      font: inherit;
      font-size: 17px;
    }
    input::placeholder { color: var(--neo-muted); opacity: .75; }
    .search:focus-within { outline: 3px solid var(--neo-accent); outline-offset: 2px; }
    .body { display: flex; flex-direction: column; gap: 2px; margin-top: 8px; padding: 2px; }
    .group { padding: 10px 14px 4px; color: var(--neo-muted); font-size: 13px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; }
    .option {
      display: flex;
      flex: none;
      align-items: center;
      gap: 14px;
      min-height: 46px;
      padding: 0 14px;
      border-radius: 16px;
      font-weight: 600;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      transition: background-color var(--neo-close);
    }
    .option[aria-selected=true] { background: var(--neo-glass-hover); box-shadow: inset 0 0 0 2px var(--neo-accent); }
    .option[aria-disabled=true] { opacity: .55; cursor: not-allowed; }
    .option neo-icon { flex: none; }
    .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    kbd { flex: none; color: var(--neo-muted); font: inherit; font-size: 13px; opacity: .75; }
    .empty { margin: 0; padding: 26px 14px; color: var(--neo-muted); text-align: center; }
    @media (forced-colors: active) { .option[aria-selected=true] { outline: 2px solid Highlight; } }
  `];

  /** What it can do. As an attribute it is JSON. */
  @property({ type: Array }) commands: NeoCommand[] = [];

  /** The hint in the empty search field. */
  @property() placeholder = '';

  /** A key that opens it together with Ctrl or ⌘, such as k. */
  @property() hotkey = '';

  @state() private query = '';
  @state() private active = 0;

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('keydown', this.#hotkey);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.#hotkey);
  }

  readonly #hotkey = (event: KeyboardEvent): void => {
    if (!this.hotkey || !(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== this.hotkey.toLowerCase()) return;
    event.preventDefault();
    if (this.open) this.close();
    else this.show();
  };

  protected override willUpdate(changes: PropertyValues<this>): void {
    if (changes.has('open') && this.open) {
      this.query = '';
      this.active = 0;
    }
  }

  protected override updated(changes: PropertyValues<this>): void {
    super.updated(changes);
    const seen = changes as Map<string, unknown>;
    if (seen.has('active') || seen.has('query')) this.renderRoot.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
  }

  /** The commands that match what is typed: every word somewhere, those that start with it first. */
  get #found(): NeoCommand[] {
    const words = plain(this.query).split(/\s+/).filter(Boolean);
    if (!words.length) return this.commands;
    const hits = this.commands.filter((command) => {
      const text = plain(`${command.label} ${command.keywords ?? ''} ${command.group ?? ''}`);
      return words.every((word) => text.includes(word));
    });
    const first = (command: NeoCommand) => (plain(command.label).startsWith(words[0]!) ? 0 : 1);
    return hits.sort((a, b) => first(a) - first(b));
  }

  /** Listed under their headings, in the order the headings first come. */
  #grouped(found: NeoCommand[]): [string, NeoCommand[]][] {
    const groups = new Map<string, NeoCommand[]>();
    for (const command of found) groups.set(command.group ?? '', [...(groups.get(command.group ?? '') ?? []), command]);
    return [...groups];
  }

  #run(command: NeoCommand | undefined): void {
    if (!command || command.disabled) return;
    const run = this.dispatchEvent(new CustomEvent<NeoCommandDetail>('neo-select', {
      detail: { value: command.value, command },
      bubbles: true,
      composed: true,
      cancelable: true,
    }));
    if (run) this.close();
  }

  #key(event: KeyboardEvent, list: NeoCommand[]): void {
    const by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (by && list.length) {
      event.preventDefault();
      this.active = (this.active + by + list.length) % list.length;
    } else if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      this.#run(list[this.active]);
    }
  }

  protected override render() {
    const list = this.#grouped(this.#found).flatMap(([, commands]) => commands);
    const active = Math.min(this.active, Math.max(0, list.length - 1));
    let i = -1;
    return html`<dialog class="glass" aria-label=${this.heading || texts.commands} @close=${this.onClose} @cancel=${this.onCancel} @click=${this.onClick}>
      <div class="search"><neo-icon name="search"></neo-icon>
        <input role="combobox" aria-expanded="true" aria-controls="list" aria-autocomplete="list" autocomplete="off" spellcheck="false"
          aria-label=${this.placeholder || texts.searchCommands} placeholder=${this.placeholder || texts.searchCommands}
          aria-activedescendant=${list.length ? `c${active}` : nothing} .value=${this.query}
          @input=${(event: Event) => { this.query = (event.target as HTMLInputElement).value; this.active = 0; }}
          @keydown=${(event: KeyboardEvent) => this.#key(event, list)}>
      </div>
      ${list.length ? html`<div class="body" role="listbox" id="list" aria-label=${this.heading || texts.commands}>
        ${this.#grouped(list).map(([group, commands], g) => html`<div role="group" aria-labelledby=${group ? `g${g}` : nothing}>
          ${group ? html`<div class="group" id=${`g${g}`} role="presentation">${group}</div>` : nothing}
          ${commands.map((command) => {
            const at = ++i;
            return html`<div class="option" role="option" id=${`c${at}`} aria-selected=${String(at === active)} aria-disabled=${command.disabled ? 'true' : nothing}
              @pointermove=${(event: PointerEvent) => { if (event.pointerType === 'mouse' && this.active !== at) this.active = at; }}
              @click=${() => this.#run(command)}>
              ${command.icon ? html`<neo-icon name=${command.icon}></neo-icon>` : nothing}<span class="label">${command.label}</span>
              ${command.shortcut ? html`<kbd>${command.shortcut}</kbd>` : nothing}</div>`;
          })}</div>`)}
      </div>` : html`<div class="body" id="list"><p class="empty" role="status">${texts.nothingFound}</p></div>`}
    </dialog>`;
  }
}

define('neo-command-palette', NeoCommandPalette);

declare global {
  interface HTMLElementTagNameMap { 'neo-command-palette': NeoCommandPalette }
}
