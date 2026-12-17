import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { chooser, chooserStyles } from './parts.js';
import type { NeoOption } from './segmented.js';
import { base } from './styles.js';
import './switch.js';
import { texts } from './texts.js';

/**
 * An automation: when something happens, and only if something is true, then do something.
 *
 * @element neo-rule
 * @fires {CustomEvent<NeoChangeDetail>} input - The user changed something
 * @fires {CustomEvent<NeoChangeDetail>} change - The user changed something. The detail says what
 */
export class NeoRule extends NeoDevice {
  static override styles = [base, chooserStyles, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.5; }
    .parts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 18px; }
    .part { min-width: 0; padding: 18px 20px 20px; border-radius: 26px; box-shadow: var(--neo-raised-2); }
    :host([flat]) .part { padding: 0; box-shadow: none; }
    .part > span { display: block; margin-bottom: 8px; color: var(--neo-muted); font-size: 14px; font-weight: 600; }
    .foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 24px; margin-top: 18px; }
    p { flex: 1 1 260px; margin: 0; font-weight: 600; overflow-wrap: anywhere; }
    neo-switch { margin-inline-start: auto; }
    @media (forced-colors: active) { .part { border: 1px solid CanvasText; } }
  `];

  /** What starts it, one of triggers. */
  @property() trigger = '';

  /** What can start it: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) triggers: NeoOption[] = [];

  /** What must also be true, one of conditions. */
  @property() condition = '';

  /** What can be asked for. Without any, this part is left out. As an attribute it is JSON. */
  @property({ type: Array }) conditions: NeoOption[] = [];

  /** What it does, one of actions. */
  @property() action = '';

  /** What it can do. As an attribute it is JSON. */
  @property({ type: Array }) actions: NeoOption[] = [];

  /** Whether the rule is on. */
  @property({ type: Boolean, reflect: true }) active = false;

  /** The whole rule as one sentence. */
  @property() note = '';

  #part(label: string, property: 'trigger' | 'condition' | 'action', options: NeoOption[]) {
    if (!options.length) return nothing;
    return html`<div class="part"><span>${label}</span>${chooser({ label, options, value: this[property], disabled: this.disabled, pick: (value) => this.commitOnce(property, value) })}</div>`;
  }

  protected override render() {
    const take = (event: Event) => this.take('active', event);
    return html`
      <div class="parts">${this.#part(texts.when, 'trigger', this.triggers)}${this.#part(texts.onlyIf, 'condition', this.conditions)}${this.#part(texts.then, 'action', this.actions)}</div>
      <div class="foot">${this.note ? html`<p aria-live="polite">${this.note}</p>` : nothing}<neo-switch .checked=${this.active} ?disabled=${this.disabled} @input=${take} @change=${take}>${texts.ruleOn}</neo-switch></div>`;
  }
}

define('neo-rule', NeoRule);

declare global {
  interface HTMLElementTagNameMap { 'neo-rule': NeoRule }
}
