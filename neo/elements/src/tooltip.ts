import { LitElement, css, html } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define } from './define.js';
import { base, glass } from './styles.js';

const WAIT = 400;
const PRESS = 500;
const LINGER = 1500;
const GAP = 8;
const MARGIN = 8;
let count = 0;

/**
 * A short hint in a small drop of glass above what it explains, such as an icon-only button. It shows
 * after a moment under the mouse, at once on keyboard focus, and while a finger rests on it. The mouse can
 * move onto it, and Escape hides it. Screen
 * readers hear it as the description. Never put anything to press into it.
 *
 * @element neo-tooltip
 * @slot - What it explains
 */
export class NeoTooltip extends LitElement {
  static override styles = [base, glass, css`
    :host { display: inline-flex; }
    .tip {
      position: fixed;
      inset: auto;
      max-width: min(260px, calc(100vw - 16px));
      margin: 0;
      padding: 7px 12px;
      border: 0;
      border-radius: 14px;
      font-size: 14px;
      font-weight: 600;
      line-height: 1.35;
      opacity: 0;
      transform: translateY(var(--from, 4px)) scale(.96);
      transition: opacity var(--neo-close) var(--neo-ease), transform var(--neo-close) var(--neo-ease), display var(--neo-close) allow-discrete, overlay var(--neo-close) allow-discrete;
    }
    .tip:popover-open { opacity: 1; transform: none; transition-duration: var(--neo-open); }
    @starting-style { .tip:popover-open { opacity: 0; transform: translateY(var(--from, 4px)) scale(.96); } }
  `];

  /** The hint. */
  @property() text = '';

  @query('.tip') private tip!: HTMLElement;
  #timer = 0;
  #note: HTMLSpanElement | null = null;
  #target: HTMLElement | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    // The description lives next to what it describes, so that its id can be pointed at.
    this.#note ??= Object.assign(document.createElement('span'), { id: `neo-tooltip-${++count}`, slot: 'description', hidden: true });
    if (!this.#note.isConnected) this.append(this.#note);
    this.addEventListener('pointerenter', this.#enter);
    this.addEventListener('pointerleave', this.#leave);
    this.addEventListener('pointerdown', this.#down);
    this.addEventListener('pointerup', this.#up);
    this.addEventListener('pointercancel', this.#up);
    this.addEventListener('focusin', this.#focus);
    this.addEventListener('focusout', this.#hide);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#hide();
  }

  protected override updated(): void {
    if (this.#note) this.#note.textContent = this.text;
    this.#target?.setAttribute('aria-describedby', this.#note!.id);
  }

  #slot(event: Event): void {
    this.#target = ((event.target as HTMLSlotElement).assignedElements()[0] as HTMLElement | undefined) ?? null;
    this.#target?.setAttribute('aria-describedby', this.#note!.id);
  }

  #enter = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(this.#show, WAIT);
  };

  #leave = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') this.#hide();
  };

  // A finger has no hover: resting on it shows the hint, and it stays a moment after.
  #down = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') { this.#hide(); return; }
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(this.#show, PRESS);
  };

  #up = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') return;
    clearTimeout(this.#timer);
    if (this.#shown) this.#timer = window.setTimeout(this.#hide, LINGER);
  };

  #focus = (): void => {
    if (this.#target?.matches(':focus-visible') || this.matches(':focus-visible') || this.querySelector(':focus-visible')) this.#show();
  };

  // Escape hides it wherever the focus is, without moving the mouse away.
  #key = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.#shown) { event.stopPropagation(); this.#hide(); }
  };

  get #shown(): boolean { return this.tip?.matches(':popover-open') ?? false; }

  #show = (): void => {
    clearTimeout(this.#timer);
    if (!this.text || !this.isConnected) return;
    if (!this.#shown) this.tip.showPopover();
    this.#place();
    document.addEventListener('keydown', this.#key, true);
  };

  #hide = (): void => {
    clearTimeout(this.#timer);
    document.removeEventListener('keydown', this.#key, true);
    if (this.#shown) this.tip.hidePopover();
  };

  #place(): void {
    const anchor = (this.#target ?? this).getBoundingClientRect();
    const tip = this.tip;
    const width = document.documentElement.clientWidth;
    const up = anchor.top - GAP - tip.offsetHeight >= MARGIN;
    tip.style.left = `${Math.max(MARGIN, Math.min(anchor.left + anchor.width / 2 - tip.offsetWidth / 2, width - tip.offsetWidth - MARGIN))}px`;
    tip.style.top = `${up ? anchor.top - GAP - tip.offsetHeight : anchor.bottom + GAP}px`;
    tip.style.setProperty('--from', up ? '4px' : '-4px');
  }

  protected override render() {
    return html`<slot @slotchange=${this.#slot}></slot><div class="tip glass" popover="manual" aria-hidden="true">${this.text}</div>`;
  }
}

define('neo-tooltip', NeoTooltip);

declare global {
  interface HTMLElementTagNameMap { 'neo-tooltip': NeoTooltip }
}
