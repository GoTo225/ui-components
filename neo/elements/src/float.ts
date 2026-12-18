import { css, type LitElement, type ReactiveController } from 'lit';

const GAP = 8;
const MARGIN = 8;

/** A glass panel that opens from a button. Use it with popover="auto" and place(). */
export const floating = css`
  .panel {
    position: fixed;
    inset: auto;
    flex-direction: column;
    margin: 0;
    border: 0;
    overflow: auto;
    overscroll-behavior: contain;
    outline: none;
    opacity: 0;
    transform: translateY(var(--from, -8px)) scale(.97);
    pointer-events: none;
    transition:
      opacity var(--neo-close) var(--neo-ease),
      transform var(--neo-close) var(--neo-ease),
      display var(--neo-close) allow-discrete,
      overlay var(--neo-close) allow-discrete;
  }
  .panel:popover-open {
    display: flex;
    opacity: 1;
    transform: none;
    pointer-events: auto;
    transition-duration: var(--neo-open);
  }
  @starting-style {
    .panel:popover-open {
      opacity: 0;
      transform: translateY(var(--from, -8px)) scale(.97);
    }
  }
`;

/** Puts an open panel below its button, or above it if there is more room. False if the button has scrolled away. */
export function place(panel: HTMLElement, button: Element, align: 'start' | 'end' = 'start'): boolean {
  const anchor = button.getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  // A keyboard on the screen covers the lower part of the page. Zoomed in, the numbers mean something else.
  const seen = window.visualViewport?.scale === 1 ? window.visualViewport : null;
  const top = seen?.offsetTop ?? 0;
  const height = seen ? top + seen.height : window.innerHeight;
  if (anchor.bottom < top || anchor.top > height) return false;
  panel.style.maxHeight = '';
  const below = height - anchor.bottom - GAP - MARGIN;
  const above = anchor.top - top - GAP - MARGIN;
  const up = panel.offsetHeight > below && above > below;
  panel.style.maxHeight = `${Math.max(up ? above : below, 96)}px`;

  const atRight = (align === 'end') !== (getComputedStyle(panel).direction === 'rtl');
  const left = atRight ? anchor.right - panel.offsetWidth : anchor.left;
  panel.style.left = `${Math.max(MARGIN, Math.min(left, width - panel.offsetWidth - MARGIN))}px`;
  panel.style.top = `${up ? anchor.top - GAP - panel.offsetHeight : anchor.bottom + GAP}px`;
  panel.style.transformOrigin = `${atRight ? 'calc(100% - 30px)' : '30px'} ${up ? '100%' : '0'}`;
  panel.style.setProperty('--from', up ? '8px' : '-8px');
  return true;
}

/** Opens and closes the .panel of a component, and keeps it at its anchor. */
export class Popup implements ReactiveController {
  open = false;
  #wasOpen = false;

  constructor(private readonly host: LitElement, private readonly back?: () => void, private readonly anchor = '.box') {
    host.addController(this);
  }

  get #panel(): HTMLElement { return this.host.renderRoot.querySelector<HTMLElement>('.panel')!; }

  hostDisconnected(): void {
    this.#watch(false);
    this.open = false;
  }

  /** Call when the opener is pressed. The browser closes the panel on press, and the click that follows must not open it again. */
  pressed(): void { this.#wasOpen = this.open; }
  get free(): boolean {
    const free = !this.open && !this.#wasOpen;
    this.#wasOpen = false;
    return free;
  }

  /** Opens it, and moves the focus to the first of these that is there. */
  async show(...focus: string[]): Promise<void> {
    if (this.open) return;
    this.open = true;
    this.host.requestUpdate();
    await this.host.updateComplete;
    if (!this.open || !this.host.isConnected) return;
    const panel = this.#panel;
    panel.style.minWidth = `${this.host.renderRoot.querySelector(this.anchor)!.getBoundingClientRect().width}px`;
    panel.showPopover();
    this.place();
    this.#watch(true);
    if (!focus.length) return;
    const first = focus.map((one) => panel.querySelector<HTMLElement>(one)).find(Boolean) ?? panel;
    first.focus({ preventScroll: true });
    first.scrollIntoView({ block: 'nearest' });
  }

  hide(): void {
    if (!this.open) return;
    if (this.#panel.matches(':popover-open')) this.#panel.hidePopover();
    else this.#closed();
  }

  /** Closes it, and gives the focus back. */
  close(): void {
    this.hide();
    this.back?.();
  }

  // Also when the browser closes it: a press outside.
  readonly onToggle = (event: ToggleEvent): void => { if (event.newState === 'closed') this.#closed(); };

  #closed(): void {
    this.#watch(false);
    this.open = false;
    this.host.requestUpdate();
  }

  readonly place = (event?: Event): void => {
    if (!this.open || (event?.type === 'scroll' && event.composedPath().includes(this.#panel))) return;
    if (!place(this.#panel, this.host.renderRoot.querySelector(this.anchor)!)) this.hide();
  };

  #watch(on: boolean): void {
    const change = on ? 'addEventListener' : 'removeEventListener';
    window[change]('resize', this.place);
    window[change]('scroll', this.place, true);
    window.visualViewport?.[change]('resize', this.place);
  }
}
