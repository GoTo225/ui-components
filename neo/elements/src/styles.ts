import { css } from 'lit';

export const base = css`
  :host {
    box-sizing: border-box;
    font-family: var(--neo-font, system-ui, sans-serif);
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  :host([hidden]) { display: none !important; }
  *, *::before, *::after { box-sizing: border-box; }
  ::slotted(svg) { flex: none; }
`;

export const focusRing = css`
  :host { outline: none; }
  :host(:focus-visible) {
    outline: 3px solid var(--neo-accent);
    outline-offset: 3px;
  }
`;

/**
 * Liquid glass, for everything that floats above the page.
 * It also swaps the depth variables, so neo controls placed inside lose their ground shadows.
 */
export const glass = css`
  .glass {
    --neo-shade: var(--neo-glass-shade);
    --neo-light: var(--neo-glass-glow);
    --neo-muted: var(--neo-ink);
    --neo-edge: var(--neo-glass-edge);
    --neo-raised-1: 0 1px 4px var(--neo-glass-shade), var(--neo-none), inset 1px 1px .5px var(--neo-glass-rim), inset -1px -1px .5px var(--neo-glass-glow);
    --neo-raised-2: var(--neo-raised-1);
    --neo-raised-3: var(--neo-raised-1);
    --neo-sunk-1: var(--neo-none), var(--neo-none), inset 1px 2px 5px var(--neo-glass-shade), inset -1px -1px .5px var(--neo-glass-glow);
    --neo-sunk-2: var(--neo-sunk-1);
    color: var(--neo-ink);
    background: var(--neo-glass);
    -webkit-backdrop-filter: blur(14px) saturate(1.7);
    backdrop-filter: blur(14px) saturate(1.7);
    border-radius: var(--neo-radius-float);
    box-shadow:
      inset 1.5px 1.5px 1px -.5px var(--neo-glass-rim),
      inset -1px -1px 1px var(--neo-glass-glow),
      inset 0 0 14px var(--neo-glass-glow),
      0 0 0 .5px var(--neo-glass-shade),
      0 12px 30px var(--neo-glass-shade);
  }
  @media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
    .glass {
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
      outline: 1px solid var(--neo-edge);
      outline-offset: -1px;
    }
  }
  @media (forced-colors: active) {
    .glass { border: 1px solid CanvasText; }
  }
`;

/** A raised surface, for components that bring their own card. The flat attribute takes it away. */
export const card = css`
  :host {
    display: block;
    min-width: 0;
    padding: 22px;
    border-radius: 28px;
    color: var(--neo-ink);
    font-size: 16px;
    line-height: 1.5;
    box-shadow: var(--neo-raised-2);
  }
  :host([flat]) { padding: 0; box-shadow: none; }
  @media (forced-colors: active) {
    :host(:not([flat])) { border: 1px solid CanvasText; }
  }
`;

/** For plain buttons inside a component. */
export const innerFocus = css`
  button { font: inherit; color: inherit; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
  button:focus-visible, [tabindex]:focus-visible { outline: 3px solid var(--neo-accent); outline-offset: 3px; }
`;

/** For screen readers only. */
export const hiddenText = css`
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
