import { LitElement, css, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { base, glass, innerFocus } from './styles.js';

/**
 * The ground for overlays that block the page: dialog, drawer, sheet. They are the browser's own modal
 * dialog, so focus stays inside, Escape closes, and focus goes back where it was. They float, so they are glass.
 * A drawer or a sheet follows a finger that pulls it away, and closes when let go far enough.
 */
export abstract class NeoOverlay extends LitElement {
  static override styles: CSSResultGroup = [base, glass, innerFocus, css`
    :host { display: contents; }
    dialog {
      max-width: none;
      max-height: none;
      margin: 0;
      padding: 0;
      border: 0;
      color: var(--neo-ink);
      font-size: 16px;
      line-height: 1.5;
      outline: none;
      opacity: 0;
      transition:
        opacity var(--neo-close) var(--neo-ease), transform var(--neo-close) var(--neo-ease),
        display var(--neo-close) allow-discrete, overlay var(--neo-close) allow-discrete;
    }
    dialog[open] { display: flex; flex-direction: column; opacity: 1; transform: none; transition-duration: var(--neo-open); }
    dialog.pulled { transition: none; }
    dialog::backdrop {
      background: rgba(10, 20, 18, .28);
      -webkit-backdrop-filter: blur(2px);
      backdrop-filter: blur(2px);
      opacity: 0;
      transition: opacity var(--neo-close) var(--neo-ease), display var(--neo-close) allow-discrete, overlay var(--neo-close) allow-discrete;
    }
    dialog[open]::backdrop { opacity: 1; transition-duration: var(--neo-open); }
    @starting-style {
      dialog[open] { opacity: 0; }
      dialog[open]::backdrop { opacity: 0; }
    }
    .head { display: flex; align-items: center; gap: 12px; }
    .heading { flex: 1; min-width: 0; margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -.01em; line-height: 1.3; overflow-wrap: anywhere; }
    .body { flex: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; }
    .foot { display: flex; flex-wrap: wrap; gap: 12px; }
    .foot:not(.has) { display: none; }
    @media (prefers-reduced-transparency: reduce) { dialog::backdrop { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(10, 20, 18, .5); } }
  `];

  /** Whether it is open. */
  @property({ type: Boolean, reflect: true }) open = false;

  /** The heading at the top, also its name for screen readers. */
  @property() heading = '';

  /** Only its own buttons close it: not Escape, not a tap outside, not pulling it away. */
  @property({ type: Boolean }) persistent = false;

  @query('dialog') protected dialog!: HTMLDialogElement;

  /** Which way pulling closes it, and how far it is. Nothing for an overlay that cannot be pulled. */
  protected pullTo: 'down' | 'start' | 'end' | null = null;
  #pull: { id: number; from: number; size: number; by: number; at: number; speed: number } | null = null;

  /** Opens it. */
  show(): void { this.open = true; }

  /** Closes it. */
  close(): void { this.open = false; }

  protected override updated(changes: PropertyValues<this>): void {
    if (!changes.has('open') || !this.dialog) return;
    if (this.open && !this.dialog.open) {
      this.dialog.style.transform = '';
      this.dialog.showModal();
      // The browser starts on the first control; a slotted one marked autofocus wins, such as the safe answer.
      this.querySelector<HTMLElement>('[autofocus]')?.focus();
      this.dispatchEvent(new CustomEvent<void>('neo-open', { bubbles: true, composed: true }));
    } else if (!this.open && this.dialog.open) {
      this.dialog.close();
    }
  }

  /** The browser closed it, or we did. */
  protected onClose(): void {
    this.open = false;
    this.dispatchEvent(new CustomEvent<void>('neo-close', { bubbles: true, composed: true }));
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    if (!this.persistent) this.close();
  }

  /** A tap on the dimmed page around it. */
  protected onClick(event: MouseEvent): void {
    if (event.target !== this.dialog || this.persistent || this.#pull) return;
    const box = this.dialog.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) this.close();
  }

  protected onFoot(event: Event): void {
    (event.target as HTMLElement).parentElement?.classList.toggle('has', (event.target as HTMLSlotElement).assignedElements().length > 0);
  }

  #along(event: PointerEvent): number {
    const rtl = getComputedStyle(this.dialog).direction === 'rtl';
    if (this.pullTo === 'down') return event.clientY;
    const x = event.clientX;
    return (this.pullTo === 'end') !== rtl ? x : -x;
  }

  protected pullStart(event: PointerEvent): void {
    if (!this.pullTo || this.persistent || event.button || (event.target as Element).closest('button, a, input, neo-button')) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    const box = this.dialog.getBoundingClientRect();
    this.#pull = { id: event.pointerId, from: this.#along(event), size: this.pullTo === 'down' ? box.height : box.width, by: 0, at: performance.now(), speed: 0 };
  }

  protected pullMove(event: PointerEvent): void {
    const pull = this.#pull;
    if (!pull || event.pointerId !== pull.id) return;
    const by = Math.max(0, this.#along(event) - pull.from);
    const now = performance.now();
    pull.speed = (by - pull.by) / Math.max(1, now - pull.at);
    pull.by = by;
    pull.at = now;
    if (by > 4) this.dialog.classList.add('pulled');
    this.dialog.style.transform = this.#moved(by);
  }

  protected pullEnd(cancel = false): void {
    const pull = this.#pull;
    if (!pull) return;
    this.#pull = null;
    this.dialog.classList.remove('pulled');
    // Far enough, or flicked.
    if (!cancel && (pull.by > pull.size * .3 || pull.speed > .6)) {
      // On from where the finger left it, out of sight.
      this.dialog.style.transform = this.#moved(pull.size * 1.1);
      this.close();
    } else {
      this.dialog.style.transform = '';
    }
  }

  #moved(by: number): string {
    if (this.pullTo === 'down') return `translateY(${by}px)`;
    const rtl = getComputedStyle(this.dialog).direction === 'rtl';
    return `translateX(${(this.pullTo === 'end') !== rtl ? by : -by}px)`;
  }
}
