import { css } from 'lit';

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
  const height = window.innerHeight;
  if (anchor.bottom < 0 || anchor.top > height) return false;
  panel.style.maxHeight = '';
  const below = height - anchor.bottom - GAP - MARGIN;
  const above = anchor.top - GAP - MARGIN;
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
