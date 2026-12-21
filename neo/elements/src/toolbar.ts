import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr, setLabel, setRole } from './aria.js';
import { define } from './define.js';
import { base } from './styles.js';

/**
 * A raised bar of tools: buttons, toggle buttons, button groups, and upright neo-divider elements between them.
 * It is one stop for the Tab key; the arrow keys go from tool to tool.
 *
 * @element neo-toolbar
 * @slot - The tools
 */
export class NeoToolbar extends LitElement {
  static override styles = [base, css`
    :host { display: inline-flex; max-width: 100%; vertical-align: middle; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px; border-radius: 26px; box-shadow: var(--neo-raised-2); }
    :host([vertical]) .bar { flex-direction: column; }
    ::slotted(neo-divider) { margin: 0 4px; }
    @media (forced-colors: active) { .bar { border: 1px solid CanvasText; } }
  `];

  /** What it is for, for screen readers, for example "Drawing". */
  @property() label = '';

  /** The tools stand one above the other. */
  @property({ type: Boolean, reflect: true }) vertical = false;

  #current: HTMLElement | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'toolbar');
    this.addEventListener('keydown', this.#key);
    this.addEventListener('focusin', this.#focus);
  }

  protected override updated(): void {
    setLabel(this, this.label);
    setAttr(this, 'aria-orientation', this.vertical ? 'vertical' : null);
  }

  /** The tools that take focus, in order. */
  get #tools(): HTMLElement[] {
    const slot = this.renderRoot.querySelector('slot');
    return (slot?.assignedElements({ flatten: true }) ?? [])
      // A tool with a hint is wrapped in neo-tooltip: the tool is inside.
      .map((element) => (element.localName === 'neo-tooltip' ? element.querySelector(':scope > :not([slot=description])') : element))
      .filter((element): element is HTMLElement =>
      element instanceof HTMLElement && element.localName !== 'neo-divider' && element.getAttribute('aria-disabled') !== 'true' && !element.hasAttribute('disabled'));
  }

  /** Only one tool is a stop for the Tab key: the one used last. */
  #stops(): void {
    const tools = this.#tools;
    if (!tools.length) return;
    if (!this.#current || !tools.includes(this.#current)) this.#current = tools[0]!;
    for (const tool of tools) tool.setAttribute('tabindex', tool === this.#current ? '0' : '-1');
  }

  readonly #focus = (event: FocusEvent): void => {
    const tool = this.#tools.find((one) => one === event.target || one.contains(event.target as Node));
    if (tool && tool !== this.#current) { this.#current = tool; this.#stops(); }
  };

  readonly #key = (event: KeyboardEvent): void => {
    const tools = this.#tools;
    const at = tools.findIndex((one) => one === event.target || one.contains(event.target as Node));
    if (at < 0) return;
    const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const by = this.vertical
      ? { ArrowDown: 1, ArrowUp: -1 }[event.key]
      : { ArrowRight: rtl, ArrowLeft: -rtl }[event.key];
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tools.length - 1 : by === undefined ? -1 : (at + by + tools.length) % tools.length;
    // A button group inside keeps its own arrow keys.
    if (next < 0 || (event.target as Element).localName === 'neo-segmented') return;
    event.preventDefault();
    this.#current = tools[next]!;
    this.#stops();
    this.#current.focus();
  };

  protected override render() {
    return html`<div class="bar"><slot @slotchange=${() => this.#stops()}></slot></div>`;
  }
}

define('neo-toolbar', NeoToolbar);

declare global {
  interface HTMLElementTagNameMap { 'neo-toolbar': NeoToolbar }
}
