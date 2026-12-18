import { html } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { ListKeys, optionOf, tickOf, wordsOf, type NeoOption } from './list.js';
import { NeoPickMany, pickStyles } from './pick.js';
import { base } from './styles.js';

/**
 * Any number of many. The list of glass stays open until the user is done.
 *
 * @element neo-multi-select
 * @fires {Event} input - The user added or removed one
 * @fires {Event} change - The user added or removed one
 */
export class NeoMultiSelect extends NeoPickMany {
  static override styles = [base, ...pickStyles];

  protected readonly kind = 'listbox';

  /** The choices: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) options: NeoOption[] = [];

  #keys = new ListKeys((item) => item.click(), () => this.popup.close());

  protected get text(): string {
    return this.say((this.options ?? []).map(optionOf).filter((one) => this.value.includes(one.value)).map((one) => one.label));
  }

  #flip(value: string): void {
    const on = !this.value.includes(value);
    // In the order of the list, whatever the order of the presses.
    this.choose(this.options.map(optionOf).map((one) => one.value).filter((one) => (one === value ? on : this.value.includes(one))));
  }

  protected onKey(event: KeyboardEvent): void { this.#keys.press(event, this.items); }

  protected surface() {
    return this.options.map(optionOf).map((one) => {
      const on = this.value.includes(one.value);
      return html`<div class="option" role="option" tabindex="-1" aria-selected=${on} aria-disabled=${one.disabled}
        @click=${() => { if (!one.disabled) this.#flip(one.value); }}>${tickOf(on)}${wordsOf(one)}</div>`;
    });
  }
}

define('neo-multi-select', NeoMultiSelect);

declare global {
  interface HTMLElementTagNameMap { 'neo-multi-select': NeoMultiSelect }
}
