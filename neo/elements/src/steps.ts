import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import './icon.js';
import { optionOf, type NeoOption } from './list.js';
import { base, hiddenText, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * The steps of a task that takes a few, such as adding a device: which are done, which one is now, what comes.
 * Done steps can be gone back to. Without linear, any step can be chosen.
 * Where the words do not fit, as on a phone, only the current step keeps them.
 *
 * @element neo-steps
 * @fires {Event} change - The user chose another step
 */
export class NeoSteps extends LitElement {
  static override styles = [base, innerFocus, hiddenText, css`
    :host { display: block; min-width: 0; container-type: inline-size; color: var(--neo-ink); }
    ol { display: flex; margin: 0; padding: 0; list-style: none; }
    li { position: relative; display: flex; flex: 1 1 0; flex-direction: column; align-items: center; min-width: 0; text-align: center; }
    /* The groove from one step to the next, filled where the way is done. */
    li:not(:last-child)::after {
      content: '';
      position: absolute;
      top: 21px;
      inset-inline-start: calc(50% + 30px);
      width: calc(100% - 60px);
      height: 6px;
      border-radius: 3px;
      box-shadow: var(--neo-sunk-1);
      transition: background-color var(--neo-move);
    }
    li.done::after { background: var(--neo-accent); }
    .step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      max-width: 100%;
      padding: 0 4px 4px;
      border: 0;
      border-radius: 18px;
      background: none;
      color: inherit;
      font: inherit;
    }
    button.step { cursor: pointer; }
    .dot {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      color: var(--neo-muted);
      font-size: 17px;
      font-weight: 800;
      box-shadow: var(--neo-raised-1);
      transition: box-shadow var(--neo-move) var(--neo-ease), background-color var(--neo-move), color var(--neo-move), transform var(--neo-press);
    }
    button.step:active .dot { transform: scale(.94); }
    @media (hover: hover) { button.step:hover .dot { box-shadow: var(--neo-raised-2); } }
    .done .dot { color: var(--neo-accent); }
    .now .dot { background: var(--neo-accent); color: var(--neo-on-accent); box-shadow: var(--neo-raised-2); }
    .words { display: flex; flex-direction: column; max-width: 100%; }
    .label { overflow: hidden; text-overflow: ellipsis; font-size: 15px; font-weight: 700; white-space: nowrap; }
    .note { overflow: hidden; text-overflow: ellipsis; color: var(--neo-muted); font-size: 13px; white-space: nowrap; }
    .ahead .label { color: var(--neo-muted); }
    @container (max-width: 560px) {
      li:not(.now) .words { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
      li.now .words { position: absolute; top: 56px; left: 50%; width: max-content; max-width: 60vw; transform: translateX(-50%); }
      ol { padding-bottom: 46px; }
      .dot { width: 42px; height: 42px; }
      li:not(:last-child)::after { top: 18px; inset-inline-start: calc(50% + 27px); width: calc(100% - 54px); }
    }
    @media (forced-colors: active) {
      .dot { border: 1px solid CanvasText; }
      .now .dot { forced-color-adjust: none; background: Highlight; color: HighlightText; }
    }
  `];

  /** The steps, in order: strings, or objects with value, label and note. As an attribute it is JSON. */
  @property({ type: Array }) items: NeoOption[] = [];

  /** The value of the current step. The ones before it are done. */
  @property() value = '';

  /** Only done steps can be chosen; the next ones come through the task itself. */
  @property({ type: Boolean, reflect: true }) linear = false;

  /** Not to be chosen at all: it only shows how far the task is. */
  @property({ type: Boolean, reflect: true }) readonly = false;

  /** Name for screen readers. */
  @property() label = '';

  #pick(value: string, button: HTMLElement): void {
    if (value === this.value) return;
    this.value = value;
    this.dispatchEvent(new Event('change', { bubbles: true }));
    void this.updateComplete.then(() => button.isConnected && button.focus());
  }

  protected override render() {
    const steps = this.items.map(optionOf);
    const at = Math.max(0, steps.findIndex((step) => step.value === this.value));
    return html`<ol aria-label=${this.label || texts.steps}>${steps.map((step, i) => {
      const state = i < at ? 'done' : i === at ? 'now' : 'ahead';
      const can = !this.readonly && !step.disabled && i !== at && (!this.linear || i < at);
      const inner = html`<span class="dot" aria-hidden="true">${i < at ? html`<neo-icon name="check"></neo-icon>` : i + 1}</span>
        <span class="words"><span class="label">${step.label}</span>${step.note ? html`<span class="note">${step.note}</span>` : nothing}
        <span class="sr">${fill(texts.stepOf, { value: i + 1, max: steps.length })}${i < at ? `, ${texts.done}` : ''}</span></span>`;
      return html`<li class=${state}>${can
        ? html`<button type="button" class="step" @click=${(event: MouseEvent) => this.#pick(step.value, event.currentTarget as HTMLElement)}>${inner}</button>`
        : html`<span class="step" aria-current=${i === at ? 'step' : nothing}>${inner}</span>`}</li>`;
    })}</ol>`;
  }
}

define('neo-steps', NeoSteps);

declare global {
  interface HTMLElementTagNameMap { 'neo-steps': NeoSteps }
}
