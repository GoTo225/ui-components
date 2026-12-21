import { LitElement, css, html, nothing } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { define } from './define.js';
import './icon.js';
import { base, glass, hiddenText, innerFocus } from './styles.js';
import { texts } from './texts.js';

/** How a message looks, and how urgently screen readers say it. */
export type NeoToastKind = 'done' | 'info' | 'warning' | 'error';

export interface NeoToastOptions {
  kind?: NeoToastKind;
  /** The words on a button in it, for example "Undo". */
  action?: string;
  /** How long it stays, in milliseconds. 0 keeps it until it is closed. */
  duration?: number;
}

/** Says which message's button was pressed. */
export interface NeoToastDetail {
  id: string;
}

interface Message extends Required<Omit<NeoToastOptions, 'action'>> {
  id: string;
  text: string;
  action: string;
  leaving: boolean;
  shift: number;
}

const ICONS: Record<NeoToastKind, string> = { done: 'check', info: 'bell', warning: 'warning', error: 'warning' };
let count = 0;

/**
 * Short messages in drops of glass at the bottom of the screen, such as "Room saved". Put one in the page
 * and call show(). They go away on their own, but wait while the mouse or the focus is on them.
 * Swipe one sideways to send it away.
 *
 * @element neo-toast
 * @fires {CustomEvent<NeoToastDetail>} neo-toast-action - The button in a message was pressed
 */
export class NeoToast extends LitElement {
  static override styles = [base, glass, innerFocus, hiddenText, css`
    :host { display: contents; }
    :host([position=top]) .stack { inset: calc(16px + env(safe-area-inset-top)) 0 auto; flex-direction: column-reverse; }
    .stack {
      position: fixed;
      inset: auto 0 calc(16px + env(safe-area-inset-bottom));
      display: flex;
      flex-direction: column;
      justify-content: end;
      align-items: center;
      gap: 10px;
      width: min(440px, calc(100vw - 24px));
      margin: 0 auto;
      padding: 0;
      overflow: visible;
      border: 0;
      background: none;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      min-height: 56px;
      padding: 8px 8px 8px 18px;
      border-radius: 28px;
      font-weight: 600;
      touch-action: pan-y;
      transform: translateX(var(--x, 0));
      transition: transform var(--neo-open) var(--neo-pop), opacity var(--neo-open) var(--neo-ease);
      animation: rise var(--neo-open) var(--neo-pop);
    }
    @keyframes rise { from { opacity: 0; transform: translateY(16px) scale(.96); } }
    .toast.pulled { transition: none; }
    .toast.leaving { opacity: 0; transform: translateX(var(--x, 0)) translateY(8px) scale(.96); transition-duration: var(--neo-close); }
    .toast > neo-icon { flex: none; width: 22px; height: 22px; }
    .error > neo-icon, .warning > neo-icon { color: var(--neo-danger); }
    .done > neo-icon { color: var(--neo-accent); }
    .text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    button { flex: none; min-width: 44px; min-height: 44px; padding: 0 12px; border: 0; border-radius: 22px; background: none; font-weight: 800; cursor: pointer; }
    .action { color: var(--neo-accent); }
    .x { display: grid; place-items: center; padding: 0; }
    .x neo-icon { width: 18px; height: 18px; }
    @media (hover: hover) { button:hover { background: var(--neo-glass-hover); } }
  `];

  /** Where the newest message appears. */
  @property({ reflect: true }) position: 'bottom' | 'top' = 'bottom';

  @state() private messages: Message[] = [];
  @query('.stack') private stack!: HTMLElement;
  @query('.polite') private polite!: HTMLElement;
  @query('.urgent') private urgent!: HTMLElement;
  #timers = new Map<string, { left: number; at: number; timer: number }>();
  #paused = false;
  #pull: { id: string; from: number; at: number; speed: number; by: number; pointer: number } | null = null;

  /** Shows a message. Returns its id, for dismiss(). */
  show(text: string, options: NeoToastOptions = {}): string {
    const id = `t${++count}`;
    const kind = options.kind ?? 'info';
    const duration = options.duration ?? (options.action || kind === 'error' ? 8000 : 5000);
    this.messages = [...this.messages, { id, text, kind, action: options.action ?? '', duration, leaving: false, shift: 0 }].slice(-4);
    // What it says is read out; an error at once.
    const region = kind === 'error' ? this.urgent : this.polite;
    void this.updateComplete.then(() => {
      region.textContent = '';
      requestAnimationFrame(() => { region.textContent = text; });
      // On top of everything, also of a dialog opened since.
      if (this.stack.matches(':popover-open')) this.stack.hidePopover();
      this.stack.showPopover();
    });
    if (duration) this.#start(id, duration);
    return id;
  }

  /** Takes a message away. */
  dismiss(id: string): void {
    const timer = this.#timers.get(id);
    if (timer) clearTimeout(timer.timer);
    this.#timers.delete(id);
    if (!this.messages.some((one) => one.id === id && !one.leaving)) return;
    this.messages = this.messages.map((one) => (one.id === id ? { ...one, leaving: true } : one));
    setTimeout(() => {
      this.messages = this.messages.filter((one) => one.id !== id);
      if (!this.messages.length && this.stack?.matches(':popover-open')) this.stack.hidePopover();
    }, 220);
  }

  #start(id: string, left: number): void {
    const timer = window.setTimeout(() => this.dismiss(id), left);
    this.#timers.set(id, { left, at: performance.now(), timer });
    if (this.#paused) this.#pause(true);
  }

  // While someone reads or reaches for it, it waits.
  #pause(on: boolean): void {
    this.#paused = on;
    for (const [id, timer] of this.#timers) {
      clearTimeout(timer.timer);
      if (on) timer.left = Math.max(1000, timer.left - (performance.now() - timer.at));
      else this.#start(id, timer.left);
    }
  }

  #down(event: PointerEvent, id: string): void {
    if (event.button || (event.target as Element).closest('button')) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.#pull = { id, from: event.clientX, at: performance.now(), speed: 0, by: 0, pointer: event.pointerId };
  }

  #move(event: PointerEvent): void {
    const pull = this.#pull;
    if (!pull || pull.pointer !== event.pointerId) return;
    const by = event.clientX - pull.from;
    const now = performance.now();
    pull.speed = (by - pull.by) / Math.max(1, now - pull.at);
    pull.by = by;
    pull.at = now;
    const toast = event.currentTarget as HTMLElement;
    toast.classList.add('pulled');
    toast.style.setProperty('--x', `${by}px`);
  }

  #up(event: PointerEvent, cancel = false): void {
    const pull = this.#pull;
    if (!pull) return;
    this.#pull = null;
    const toast = event.currentTarget as HTMLElement;
    toast.classList.remove('pulled');
    if (!cancel && (Math.abs(pull.by) > toast.offsetWidth * .35 || Math.abs(pull.speed) > .6)) {
      toast.style.setProperty('--x', `${Math.sign(pull.by || pull.speed) * toast.offsetWidth}px`);
      this.dismiss(pull.id);
    } else {
      toast.style.setProperty('--x', '0px');
    }
  }

  #action(message: Message): void {
    this.dispatchEvent(new CustomEvent<NeoToastDetail>('neo-toast-action', { detail: { id: message.id }, bubbles: true, composed: true }));
    this.dismiss(message.id);
  }

  protected override render() {
    return html`<div class="sr polite" role="status"></div><div class="sr urgent" role="alert"></div>
      <div class="stack" popover="manual" aria-label=${texts.notifications} role="region"
        @pointerenter=${() => this.#pause(true)} @pointerleave=${() => this.#pause(false)} @focusin=${() => this.#pause(true)} @focusout=${() => this.#pause(false)}>
        ${repeat(this.messages, (one) => one.id, (one) => html`<div class="toast glass ${one.kind} ${one.leaving ? 'leaving' : ''}"
          @pointerdown=${(event: PointerEvent) => this.#down(event, one.id)} @pointermove=${this.#move} @pointerup=${(event: PointerEvent) => this.#up(event)} @pointercancel=${(event: PointerEvent) => this.#up(event, true)}>
          <neo-icon name=${ICONS[one.kind]}></neo-icon>
          <span class="text" aria-hidden="true">${one.text}</span>
          ${one.action ? html`<button type="button" class="action" @click=${() => this.#action(one)}>${one.action}</button>` : nothing}
          <button type="button" class="x" aria-label=${texts.dismiss} @click=${() => this.dismiss(one.id)}><neo-icon name="close"></neo-icon></button>
        </div>`)}
      </div>`;
  }
}

define('neo-toast', NeoToast);

declare global {
  interface HTMLElementTagNameMap { 'neo-toast': NeoToast }
}
