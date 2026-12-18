import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { setAttr } from './aria.js';
import { define } from './define.js';
import { entryStyles, NeoEntry } from './entry.js';
import { format } from './format.js';
import './icon.js';
import { base } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * Takes files: dropped on it, or chosen with a press.
 *
 * @element neo-file-drop
 * @fires {Event} input - Files were added or removed
 * @fires {Event} change - Files were added or removed
 */
export class NeoFileDrop extends NeoEntry {
  static override styles = [base, ...entryStyles, css`
    .drop {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      min-height: 168px;
      padding: 24px;
      border: 2px dashed var(--neo-edge);
      border-radius: 30px;
      box-shadow: var(--neo-sunk-2);
      text-align: center;
      cursor: pointer;
      transition: border-color var(--neo-move), box-shadow var(--neo-move) var(--neo-ease);
    }
    .drop > neo-icon { width: 28px; height: 28px; margin-bottom: 6px; color: var(--neo-accent); transition: transform var(--neo-move) var(--neo-pop); }
    .drop b { font-weight: 700; overflow-wrap: anywhere; }
    .drop span { color: var(--neo-muted); font-size: 15px; }
    @media (hover: hover) { .drop:hover { border-color: var(--neo-ink); } }
    .over .drop { border-color: var(--neo-accent); border-style: solid; }
    .over .drop > neo-icon { transform: translateY(-6px) scale(1.15); }
    /* Nothing inside may catch the files on their way. */
    .over .drop > * { pointer-events: none; }
    .drop:has(:focus-visible) { outline: 3px solid var(--neo-accent); outline-offset: 3px; }
    #control { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: inherit; }
    .wrong .drop { border-color: var(--neo-danger); }
    .off .drop { border: 1px dashed var(--neo-edge); box-shadow: none; cursor: not-allowed; }
    .off .drop > neo-icon { color: inherit; }
    ul { display: flex; flex-direction: column; gap: 12px; margin: 16px 0 0; padding: 0; list-style: none; }
    li { display: flex; align-items: center; gap: 14px; min-height: 60px; padding: 8px; padding-inline-start: 20px; border-radius: 20px; box-shadow: var(--neo-raised-1); animation: come var(--neo-open) var(--neo-ease); }
    @keyframes come { from { opacity: 0; transform: translateY(-8px); } }
    @media (prefers-reduced-motion: reduce) { li { animation: none; } }
    li span { flex: 1; min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
    li small { flex: none; color: var(--neo-muted); font-size: 14px; font-variant-numeric: tabular-nums; }
    li button { display: grid; flex: none; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 14px; background: none; cursor: pointer; }
    li button:disabled { cursor: not-allowed; }
    @media (hover: hover) { li button:hover:not(:disabled) { color: var(--neo-danger); } }
    @media (forced-colors: active) { li { border: 1px solid CanvasText; } }
  `];

  // Before the control: from then on, every property that is set asks for them.
  #files: File[] = [];

  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'file' });

  /** The files. Only your app can set them, a browser never does. */
  @property({ type: Array })
  get files(): File[] { return this.#files; }
  set files(next: File[]) {
    const old = this.#files;
    this.#files = next ? [...next] : [];
    this.requestUpdate('files', old);
  }

  /** The line in the middle, for example "Drop a floor plan here". */
  @property() prompt = '';

  /** The quieter line below it, for example "or choose a PNG or PDF". */
  @property() note = '';

  /** Which files it takes, for example ".pdf,image/*". */
  @property() accept = '';

  /** Takes more than one. */
  @property({ type: Boolean }) multiple = false;

  /** The most bytes one file may have. */
  @property({ type: Number, attribute: 'max-size' }) maxSize: number | undefined;

  @state() private over = false;
  /** Why the last file was not taken. */
  @state() private refused = '';

  protected override get formValue(): FormData | null {
    if (!this.name || !this.#files.length) return null;
    const data = new FormData();
    for (const file of this.#files) data.append(this.name, file);
    return data;
  }

  protected override restore(): void {
    this.refused = '';
    this.files = [];
  }

  protected override get wrong(): boolean { return !!this.refused || super.wrong; }

  protected override prepare(): void {
    const { native } = this;
    native.required = this.required && !this.#files.length;
    native.accept = this.accept ?? '';
    native.multiple = !!this.multiple;
  }

  protected override firstUpdated(): void {
    super.firstUpdated();
    const { native } = this;
    native.setAttribute('aria-describedby', 'message');
    for (const type of ['input', 'change']) native.addEventListener(type, (event) => event.stopPropagation());
    native.addEventListener('change', () => {
      const files = [...native.files ?? []];
      native.value = ''; // so that the same file can be chosen again
      this.#take(files);
    });
  }

  #fits(file: File): boolean {
    const wanted = this.accept.split(',').map((one) => one.trim().toLowerCase()).filter(Boolean);
    return !wanted.length || wanted.some((one) => (one.startsWith('.') ? file.name.toLowerCase().endsWith(one) : one.endsWith('/*') ? file.type.startsWith(one.slice(0, -1)) : file.type === one));
  }

  #size(bytes: number): string {
    const step = bytes < 1000 ? 0 : bytes < 999_500 ? 1 : bytes < 999_500_000 ? 2 : 3;
    const value = bytes / 1000 ** step;
    return format(this, value, ['B', 'kB', 'MB', 'GB'][step], value < 10 && step > 1 ? 1 : 0);
  }

  #take(files: File[]): void {
    if (!files.length || this.inactive) return;
    const good: File[] = [];
    this.refused = '';
    for (const file of this.multiple ? files : files.slice(0, 1)) {
      if (!this.#fits(file)) this.refused ||= fill(texts.wrongKind, { name: file.name });
      else if (this.maxSize !== undefined && file.size > this.maxSize) this.refused ||= fill(texts.tooLarge, { name: file.name, size: this.#size(this.maxSize) });
      else if (!this.multiple || !this.#files.some((one) => one.name === file.name && one.size === file.size && one.lastModified === file.lastModified)) good.push(file);
    }
    if (!good.length) return;
    this.files = this.multiple ? [...this.#files, ...good] : good;
    this.tell('input', 'change');
  }

  #remove(file: File): void {
    this.refused = '';
    this.files = this.#files.filter((one) => one !== file);
    this.native.focus({ preventScroll: true });
    this.tell('input', 'change');
  }

  #drag(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault(); // otherwise the browser opens the file
    if (this.inactive) { event.dataTransfer.dropEffect = 'none'; return; }
    event.dataTransfer.dropEffect = 'copy';
    this.over = event.type === 'dragover';
    if (event.type === 'drop') this.#take([...event.dataTransfer.files]);
  }

  protected override updated(): void {
    super.updated();
    setAttr(this.native, 'aria-label', [this.label || this.getAttribute('aria-label'), this.prompt || texts.dropFiles, this.note].filter(Boolean).join(', '));
  }

  protected override render() {
    return html`<div class="${this.wrong ? 'wrong' : ''} ${this.inactive ? 'off' : ''} ${this.over ? 'over' : ''}">
      ${this.label ? html`<span class="label" aria-hidden="true">${this.label}</span>` : nothing}
      <div class="drop" @dragover=${this.#drag} @drop=${this.#drag} @dragleave=${() => { this.over = false; }}><neo-icon name="upload"></neo-icon><b aria-hidden="true">${this.prompt || texts.dropFiles}</b>${this.note ? html`<span aria-hidden="true">${this.note}</span>` : nothing}${this.native}</div>
      ${this.refused ? html`<div id="message" class="message" aria-live="polite">${this.refused}</div>` : this.message()}
      ${this.#files.length ? html`<ul>${this.#files.map((file) => html`<li><span>${file.name}</span><small>${this.#size(file.size)}</small><button type="button" aria-label=${fill(texts.remove, { name: file.name })} ?disabled=${this.inactive} @click=${() => this.#remove(file)}><neo-icon name="close"></neo-icon></button></li>`)}</ul>` : nothing}
    </div>`;
  }
}

define('neo-file-drop', NeoFileDrop);

declare global {
  interface HTMLElementTagNameMap { 'neo-file-drop': NeoFileDrop }
}
