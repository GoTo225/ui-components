import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr, setLabel } from './aria.js';
import { NeoControl } from './control.js';
import { define } from './define.js';
import './icon.js';
import { base, focusRing } from './styles.js';

/**
 * Sets many devices at once, for example "Good night". Listen to click, start the scene,
 * and set active when it is in place.
 *
 * @element neo-scene
 * @slot icon - Your own icon, instead of one by name
 */
export class NeoScene extends NeoControl {
  static override styles = [base, focusRing, css`
    :host {
      display: block;
      min-width: 0;
      border-radius: 20px;
      color: var(--neo-ink);
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
    }
    .scene {
      display: flex;
      align-items: center;
      gap: 12px;
      height: 100%;
      min-height: 76px;
      padding: 12px 16px;
      border: 1px solid transparent;
      border-radius: inherit;
      box-shadow: var(--neo-raised-1);
      font-size: 15px;
      line-height: 1.45;
      transition: box-shadow var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease), color var(--neo-press);
    }
    @media (hover: hover) { :host(:hover) .scene:not(.active) { box-shadow: var(--neo-raised-2); } }
    :host(:active) .scene { transform: scale(.975); transition-duration: var(--neo-press); }
    .active, :host(:active) .scene { box-shadow: var(--neo-sunk-1); color: var(--neo-accent); }
    .say { min-width: 0; overflow-wrap: anywhere; }
    b { display: block; font-weight: 700; }
    .say span { color: var(--neo-muted); font-size: 14px; }
    :host([aria-disabled=true]) { color: var(--neo-muted); cursor: not-allowed; }
    :host([aria-disabled=true]) .scene { transform: none; border: 1px dashed var(--neo-edge); box-shadow: none; color: inherit; }
    @media (forced-colors: active) { .scene { border-color: ButtonText; } .active { border-color: Highlight; } }
  `];

  /** What it is called. */
  @property() label = '';

  /** What it does, for example "All off, locked". */
  @property() note = '';

  /** The name of an icon, see neo-icon. */
  @property() icon = '';

  /** Whether the home is in this scene now. */
  @property({ type: Boolean, reflect: true }) active = false;

  protected readonly controlRole = 'button';

  constructor() {
    super();
    this.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.target !== this || event.repeat) return;
      event.preventDefault();
      this.click();
    });
  }

  protected override updated(): void {
    super.updated();
    setLabel(this, [this.label, this.note].filter(Boolean).join(', '));
    setAttr(this, 'aria-pressed', String(this.active));
  }

  protected override render() {
    return html`<div class="scene ${this.active ? 'active' : ''}">
      <slot name="icon"><neo-icon name=${this.icon}></neo-icon></slot>
      <span class="say"><b>${this.label}</b> ${this.note ? html`<span>${this.note}</span>` : nothing}</span>
    </div>`;
  }
}

define('neo-scene', NeoScene);

declare global {
  interface HTMLElementTagNameMap { 'neo-scene': NeoScene }
}
