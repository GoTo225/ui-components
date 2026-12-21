import { LitElement, css, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { setAttr, setLabel, setRole } from './aria.js';
import './button.js';
import { define } from './define.js';
import './icon.js';
import { base, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * Slides side by side, one shown at a time. Swipe them with a finger, or use the arrows and dots,
 * or the arrow keys on the slides.
 * It never moves on its own.
 *
 * @element neo-carousel
 * @slot - The slides
 * @fires {Event} change - Another slide is shown
 */
export class NeoCarousel extends LitElement {
  static override styles = [base, innerFocus, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); }
    .track {
      display: flex;
      gap: 44px;
      margin: -14px;
      padding: 14px;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scroll-snap-type: x mandatory;
      scroll-padding: 14px;
      scrollbar-width: none;
      touch-action: pan-x pan-y;
    }
    .track::-webkit-scrollbar { display: none; }
    .track:focus-visible { outline: 3px solid var(--neo-accent); outline-offset: -3px; border-radius: 30px; }
    @media (prefers-reduced-motion: no-preference) { .track { scroll-behavior: smooth; } }
    ::slotted(*) { flex: 0 0 100%; min-width: 0; scroll-snap-align: start; }
    .nav { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 18px; }
    .dots { display: flex; flex-wrap: wrap; justify-content: center; }
    .dot { display: grid; place-items: center; width: 28px; height: 44px; padding: 0; border: 0; background: none; cursor: pointer; }
    .dot i { width: 10px; height: 10px; border: 1.5px solid var(--neo-muted); border-radius: 50%; transition: background-color var(--neo-move), transform var(--neo-move) var(--neo-pop), border-color var(--neo-move); }
    .dot[aria-current=true] i { border-color: var(--neo-accent); background: var(--neo-accent); transform: scale(1.15); }
    @media (forced-colors: active) { .dot[aria-current=true] i { forced-color-adjust: none; background: Highlight; } }
  `];

  /** What the slides are, for screen readers, for example "Scenes". */
  @property() label = '';

  /** The slide shown, counted from 0. */
  @property({ type: Number }) index = 0;

  @state() private count = 0;
  #timer = 0;
  #moving = false;
  /** Where a button sent it. Some browsers stop on the way there. */
  #target: number | null = null;
  #tries = 0;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'region');
    setAttr(this, 'aria-roledescription', 'carousel');
  }

  get #slides(): HTMLElement[] {
    return [...this.children].filter((child): child is HTMLElement => child instanceof HTMLElement && !child.slot);
  }

  get #track(): HTMLElement { return this.renderRoot.querySelector('.track')!; }

  #mark(): void {
    const slides = this.#slides;
    this.count = slides.length;
    slides.forEach((slide, i) => {
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', texts.slide);
      slide.setAttribute('aria-label', fill(texts.slideOf, { value: i + 1, max: slides.length }));
      slide.inert = i !== this.index;
    });
  }

  /** Where the finger or the scroll left it. */
  #scrolled(): void {
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => {
      const track = this.#track;
      // One step is a slide and the gap after it.
      const width = track.clientWidth - 28 + 44;
      const at = Math.max(0, Math.min(this.count - 1, Math.round(Math.abs(track.scrollLeft) / width)));
      if (this.#target !== null && at !== this.#target && this.#tries++ < 3) {
        this.#track.scrollTo({ left: this.#left(this.#slides[this.#target]!) });
        return;
      }
      this.#target = null;
      this.#moving = false;
      if (at === this.index) { this.#mark(); return; }
      this.index = at;
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }, 90);
  }

  /** Where the track is scrolled to when it shows this slide. */
  #left(slide: HTMLElement): number {
    const track = this.#track;
    return track.scrollLeft + slide.getBoundingClientRect().left - track.getBoundingClientRect().left - 14;
  }

  #key(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget) return;
    const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const by = { ArrowRight: rtl, ArrowLeft: -rtl }[event.key];
    const to = event.key === 'Home' ? 0 : event.key === 'End' ? this.count - 1 : by === undefined ? -1 : this.index + by;
    if (to < 0) return;
    event.preventDefault();
    this.go(to);
  }

  /** Goes to a slide. */
  go(index: number): void {
    const at = Math.max(0, Math.min(this.count - 1, index));
    const slide = this.#slides[at];
    if (!slide) return;
    this.#moving = true;
    this.#target = at;
    this.#tries = 0;
    for (const one of this.#slides) one.inert = false;
    const track = this.#track;
    track.scrollTo({ left: this.#left(slide) });
  }

  protected override updated(changes: Map<string, unknown>): void {
    setLabel(this, this.label || texts.slides);
    if (changes.has('index') && !this.#moving) {
      const slide = this.#slides[this.index];
      const track = this.#track;
      if (slide && Math.abs(track.scrollLeft - this.#left(slide)) > 2) this.go(this.index);
    }
    if (!this.#moving) this.#mark();
  }

  protected override render() {
    return html`<div class="track" tabindex="0" @keydown=${this.#key} @scroll=${this.#scrolled} @pointerdown=${() => { this.#target = null; for (const one of this.#slides) one.inert = false; }}><slot @slotchange=${() => this.#mark()}></slot></div>
      <div class="nav">
        <neo-button icon-only aria-label=${texts.previousSlide} ?disabled=${this.index <= 0} @click=${() => this.go(this.index - 1)}><neo-icon name="left"></neo-icon></neo-button>
        <div class="dots">${Array.from({ length: this.count }, (_, i) => html`<button type="button" class="dot" aria-label=${fill(texts.slideOf, { value: i + 1, max: this.count })} aria-current=${String(i === this.index)} @click=${() => this.go(i)}><i></i></button>`)}</div>
        <neo-button icon-only aria-label=${texts.nextSlide} ?disabled=${this.index >= this.count - 1} @click=${() => this.go(this.index + 1)}><neo-icon name="right"></neo-icon></neo-button>
      </div>`;
  }
}

define('neo-carousel', NeoCarousel);

declare global {
  interface HTMLElementTagNameMap { 'neo-carousel': NeoCarousel }
}
