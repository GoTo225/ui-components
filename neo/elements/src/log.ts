import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import './icon.js';
import { base, innerFocus } from './styles.js';
import './switch.js';
import type { NeoSwitch } from './switch.js';
import { texts } from './texts.js';

export interface NeoLogEntry {
  /** When it happened, written as it should be shown. */
  time: string;
  text: string;
  /** Marks something that went wrong. */
  alert?: boolean;
}

/**
 * What happened, newest first. While it follows, new entries stay in view. Scrolling away stops that,
 * and what is being read then keeps its place.
 *
 * @element neo-log
 * @fires {Event} input - Following was switched on or off
 * @fires {Event} change - Following was switched on or off
 */
export class NeoLog extends LitElement {
  static override styles = [base, innerFocus, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 15px; line-height: 1.5; }
    .list { height: var(--neo-log-height, 232px); padding: 10px 18px; overflow: auto; overflow-anchor: none; overscroll-behavior: contain; border-radius: 22px; box-shadow: var(--neo-sunk-2); }
    .entry { display: flex; gap: 16px; padding: 8px 0; }
    time { flex: none; color: var(--neo-muted); font-variant-numeric: tabular-nums; }
    .entry > span { min-width: 0; overflow-wrap: anywhere; }
    .bad { color: var(--neo-danger); font-weight: 600; }
    neo-icon { width: 18px; height: 18px; margin-inline-end: 6px; vertical-align: -3px; }
    .none { color: var(--neo-muted); }
    neo-switch { margin-top: 10px; }
    @media (forced-colors: active) { .list { border: 1px solid CanvasText; } }
  `];

  /** What is recorded. Read out, not shown. */
  @property() label = '';

  /** The entries, newest first. Give it a new list when something is added. As an attribute it is JSON. */
  @property({ type: Array }) entries: NeoLogEntry[] = [];

  /** New entries stay in view. */
  @property({ type: Boolean, reflect: true }) following = false;

  #set(following: boolean): void {
    if (following === this.following) return;
    this.following = following;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  protected override updated(changed: PropertyValues<this>): void {
    const list = this.renderRoot.querySelector<HTMLElement>('.list')!;
    if (this.following) {
      if (changed.has('entries') || changed.has('following')) list.scrollTop = 0;
      return;
    }
    const first = changed.get('entries')?.[0];
    const added = first ? this.entries.indexOf(first) : -1;
    if (added <= 0 || !list.scrollTop) return;
    const rows = list.querySelectorAll<HTMLElement>('.entry');
    list.scrollTop += rows[added]!.offsetTop - rows[0]!.offsetTop;
  }

  #scroll(event: Event): void {
    if ((event.target as Element).scrollTop > 8) this.#set(false);
  }

  #switch(event: Event): void {
    event.stopPropagation();
    if (event.type === 'change') this.#set((event.target as NeoSwitch).checked);
  }

  protected override render() {
    return html`
      <div class="list" role="log" tabindex="0" aria-label=${this.label || nothing} aria-live=${this.following ? 'polite' : 'off'} @scroll=${this.#scroll}>
        ${this.entries.length ? this.entries.map((entry) => html`<div class="entry"><time>${entry.time}</time> <span class=${entry.alert ? 'bad' : ''}>${entry.alert ? html`<neo-icon name="warning" label=${texts.alert}></neo-icon>` : nothing}${entry.text}</span></div>`) : html`<div class="entry none">${texts.empty}</div>`}
      </div>
      <neo-switch .checked=${this.following} @input=${this.#switch} @change=${this.#switch}>${texts.followLive}</neo-switch>`;
  }
}

define('neo-log', NeoLog);

declare global {
  interface HTMLElementTagNameMap { 'neo-log': NeoLog }
}
