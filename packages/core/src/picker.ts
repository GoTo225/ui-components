import { css, html, nothing, type TemplateResult } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { boxStyles, entryStyles, NeoBox } from './entry.js';
import { floating, place } from './float.js';
import './icon.js';
import { glass } from './styles.js';

export const pickerStyles = [...entryStyles, glass, floating, boxStyles, css`
  .panel { padding: 16px; width: 374px; max-width: calc(100vw - 16px); }
  /* Attached to the ground, so it is neo. */
  .ground { padding: 20px; border-radius: 30px; box-shadow: var(--neo-raised-2); }
  .wrong .ground { outline: 1px solid var(--neo-danger); }
  .off .ground { border: 1px dashed var(--neo-edge); box-shadow: none; }
  #control::-webkit-calendar-picker-indicator { display: none; }
  #control::-webkit-date-and-time-value { text-align: start; }
  #control[type=date], #control[type=time] { min-height: 50px; font-variant-numeric: tabular-nums; }
  @media (forced-colors: active) { .ground { border: 1px solid CanvasText; } }
`];

/** An iPhone opens its own picker as soon as the field has focus, and cannot be told not to. */
const OPENS_ITSELF = CSS.supports('-webkit-touch-callout', 'none');

/**
 * Base for what is either typed or picked. The picker floats, so it is glass.
 * With inline it lies on the page instead, and there is no field.
 */
export abstract class NeoPicker extends NeoBox {
  protected abstract override readonly native: HTMLInputElement;

  #value = '';

  /** The chosen value. The attribute is the starting value. */
  @property()
  get value(): string { return this.#value; }
  set value(next: string) {
    const old = this.#value;
    this.#value = String(next ?? '');
    this.requestUpdate('value', old);
  }

  /** Shows the picker on the page all the time, instead of a field that opens it. */
  @property({ type: Boolean }) inline = false;

  @state() protected open = false;
  @query('.panel') private panel!: HTMLElement | null;
  #wasOpen = false;
  #finger = false;

  /** What the button says that opens it. */
  protected abstract get opens(): string;
  protected abstract readonly icon: string;
  /** Where the focus goes first, as a selector. */
  protected abstract readonly first: string;
  protected abstract surface(): TemplateResult;
  /** Runs before it opens. */
  protected begin(): void {}

  protected override get formValue(): string { return this.#value; }
  protected override get filled(): boolean { return true; }
  protected override get anchor(): HTMLElement {
    return (this.inline && this.renderRoot?.querySelector<HTMLElement>(this.first)) || this.native;
  }
  protected override prepare(): void { if (this.native.value !== this.#value) this.native.value = this.#value; }
  protected override restore(state: string | null): void { this.value = state ?? this.getAttribute('value') ?? ''; }

  override connectedCallback(): void {
    super.connectedCallback();
    this.begin();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#watch(false);
    this.open = false;
  }

  protected override firstUpdated(): void {
    super.firstUpdated();
    const { native } = this;
    native.addEventListener('input', () => { this.value = native.value; });
    native.addEventListener('pointerdown', (event) => { this.#finger = event.pointerType === 'touch'; });
    // The browser would open its own one.
    native.addEventListener('click', (event) => {
      if (native.type === 'text') return;
      event.preventDefault();
      if (this.#finger && !OPENS_ITSELF) void this.#show();
    }, { capture: true });
    native.addEventListener('keydown', (event) => {
      if (!((event.key === 'ArrowDown' && event.altKey) || event.key === 'F4' || (event.key === ' ' && native.type !== 'text'))) return;
      event.preventDefault();
      void this.#show();
    }, { capture: true });
  }

  /** The user chose it. */
  protected choose(value: string, ...types: ('input' | 'change')[]): void {
    if (value === this.#value) return;
    this.value = value;
    this.tell(...types);
  }

  async #show(): Promise<void> {
    if (this.inactive || this.open) return;
    this.begin();
    this.open = true;
    await this.updateComplete;
    if (!this.panel) return;
    this.panel.showPopover();
    this.#place();
    this.#watch(true);
    this.renderRoot.querySelector<HTMLElement>(this.first)?.focus({ preventScroll: true });
  }

  protected close(): void {
    if (!this.open) return;
    this.panel?.hidePopover();
    this.renderRoot.querySelector<HTMLElement>('.opener')?.focus({ preventScroll: true });
  }

  #onToggle(event: ToggleEvent): void {
    if (event.newState !== 'closed') return;
    this.#watch(false);
    this.open = false;
  }

  #place = (event?: Event): void => {
    if (!this.panel || (event?.type === 'scroll' && event.composedPath().includes(this.panel))) return;
    if (!place(this.panel, this.renderRoot.querySelector('.box')!)) this.panel.hidePopover();
  };

  #watch(on: boolean): void {
    const change = on ? 'addEventListener' : 'removeEventListener';
    window[change]('resize', this.#place);
    window[change]('scroll', this.#place, true);
  }

  /** What stands in front of the text. */
  protected front(): unknown { return nothing; }

  protected override render() {
    if (this.inline) {
      const named = this.label && this.labelStyle !== 'hidden';
      return html`<div class="entry ${this.wrong ? 'wrong' : ''} ${this.inactive ? 'off' : ''}" role="group" aria-label=${this.label || this.getAttribute('aria-label') || this.opens} aria-describedby="message">
        ${named ? html`<span class="label" aria-hidden="true">${this.label}</span>` : nothing}
        <div class="ground">${this.surface()}</div>
        ${this.message()}
      </div>`;
    }
    return html`${this.frame({
      before: this.front(),
      after: html`<button type="button" class="inside opener" aria-label=${this.opens} aria-haspopup="dialog" aria-expanded=${this.open} ?disabled=${this.inactive}
        @pointerdown=${() => { this.#wasOpen = this.open; }} @click=${() => { if (!this.#wasOpen) void this.#show(); this.#wasOpen = false; }}><neo-icon name=${this.icon}></neo-icon></button>`,
    })}
      <div class="panel glass" popover="auto" role="dialog" aria-label=${this.opens} @beforetoggle=${this.#onToggle}>${this.open ? this.surface() : nothing}</div>`;
  }
}
