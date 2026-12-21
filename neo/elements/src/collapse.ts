import { css } from 'lit';

/**
 * Content that opens and closes smoothly: the grid row grows from nothing to its height.
 * Put the content in .fold > .inner, and add .open to .fold to show it.
 */
export const collapseStyles = css`
  .fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--neo-move) var(--neo-ease), visibility var(--neo-move); visibility: hidden; }
  .fold.open { grid-template-rows: 1fr; visibility: visible; }
  .fold > .inner { min-height: 0; overflow: hidden; }
  .turn { transition: transform var(--neo-move) var(--neo-ease); }
  .open-head .turn { transform: rotate(180deg); }
  @media (prefers-reduced-motion: reduce) { .fold, .turn { transition: none; } }
`;
