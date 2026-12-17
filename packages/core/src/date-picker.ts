import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr } from './aria.js';
import './button.js';
import { Calendar, calendarStyles, monthOf, parse, today, write } from './calendar.js';
import { define } from './define.js';
import { NeoPicker, pickerStyles } from './picker.js';
import { base } from './styles.js';
import { texts } from './texts.js';

/**
 * One day, typed or chosen from a calendar. For a time span there is neo-date-range.
 *
 * @element neo-date-picker
 * @fires {Event} input - The day changes
 * @fires {Event} change - The user is done
 */
export class NeoDatePicker extends NeoPicker {
  static override styles = [base, ...pickerStyles, calendarStyles, css`
    .foot { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 12px; }
    .ground { max-width: 374px; }
  `];

  readonly #calendar: Calendar = new Calendar(this, {
    label: () => this.label || texts.chooseDate,
    min: () => this.min,
    max: () => this.max,
    span: (): [number, number] => [parse(this.value), parse(this.value)],
    pick: (day) => this.#pick(day),
    disabled: () => this.inactive,
  });

  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'date' });
  protected readonly icon = 'calendar';
  protected readonly first = 'td button[tabindex="0"]';
  protected get opens(): string { return texts.chooseDate; }

  /** The earliest day, as 2026-12-31. */
  @property() min = '';

  /** The latest day, as 2026-12-31. */
  @property() max = '';

  protected override prepare(): void {
    setAttr(this.native, 'min', this.min || null);
    setAttr(this.native, 'max', this.max || null);
    super.prepare();
  }

  protected override begin(): void {
    const day = parse(this.value);
    this.#calendar.show(this.#calendar.nearest(Number.isNaN(day) ? today() : day));
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has('value') && !changed.has('min') && !changed.has('max')) return;
    // The calendar turns to a day that was typed or set by the app.
    const day = this.#calendar.nearest(Number.isNaN(parse(this.value)) ? this.#calendar.day : parse(this.value));
    if (day !== this.#calendar.day) Object.assign(this.#calendar, { day, month: monthOf(day) });
  }

  #pick(day: number): void {
    this.#calendar.show(day);
    this.choose(write(day), 'input', 'change');
    this.close();
  }

  protected surface() {
    const now = today();
    return html`${this.#calendar.render()}
      <div class="foot">
        <neo-button ?disabled=${this.inactive || !this.#calendar.allowed(now)} @click=${() => this.#pick(now)}>${texts.today}</neo-button>
        ${this.value && !this.required ? html`<neo-button variant="quiet" ?disabled=${this.inactive} @click=${() => { this.choose('', 'input', 'change'); this.close(); }}>${texts.clear}</neo-button>` : nothing}
      </div>`;
  }
}

define('neo-date-picker', NeoDatePicker);

declare global {
  interface HTMLElementTagNameMap { 'neo-date-picker': NeoDatePicker }
}
