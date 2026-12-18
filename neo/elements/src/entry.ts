import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { setAttr } from './aria.js';
import { innerFocus } from './styles.js';

type Native = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export const entryStyles = [innerFocus, css`
  :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.4; }
  .label { display: block; margin-bottom: 8px; font-weight: 600; }
  .message { margin-top: 8px; color: var(--neo-muted); font-size: 14px; overflow-wrap: anywhere; }
  .message:empty { display: none; }
  .wrong .message { color: var(--neo-danger); font-weight: 600; }
  .off { color: var(--neo-muted); }
`];

/** The sunk box around a native control. */
export const boxStyles = css`
  .line { display: flex; align-items: center; gap: 14px; }
  .box {
    flex: 1;
    display: flex;
    align-items: stretch;
    min-width: 0;
    min-height: 52px;
    border: 1px solid var(--neo-edge);
    border-radius: var(--neo-radius);
    background: var(--neo-ground);
    box-shadow: var(--neo-sunk-1);
    cursor: text;
    transition: border-color var(--neo-move), box-shadow var(--neo-move) var(--neo-ease);
  }
  @media (hover: hover) { .box:hover { border-color: var(--neo-ink); } }
  .box:has(#control:focus-visible) { outline: 3px solid var(--neo-accent); outline-offset: 3px; }
  .wrong .box { border-color: var(--neo-danger); outline: 1px solid var(--neo-danger); outline-offset: 0; }
  .wrong .box:has(#control:focus-visible) { outline: 3px solid var(--neo-accent); outline-offset: 3px; }
  .off .box { border-color: var(--neo-edge); border-style: dashed; box-shadow: none; cursor: not-allowed; }
  .control { position: relative; flex: 1; display: flex; min-width: 0; }
  #control {
    flex: 1;
    width: 100%;
    min-width: 0;
    margin: 0;
    padding: 0 18px;
    border: 0;
    border-radius: 15px;
    outline: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 16px;
    -webkit-appearance: none;
    appearance: none;
  }
  #control:disabled { opacity: 1; -webkit-text-fill-color: currentColor; cursor: not-allowed; }
  #control::placeholder { color: var(--neo-muted); opacity: 1; }
  #control:-webkit-autofill { -webkit-text-fill-color: var(--neo-ink); caret-color: var(--neo-ink); box-shadow: inset 0 0 0 60px var(--neo-ground); }
  /* Text and icons beside the control. */
  .side { display: flex; align-items: center; gap: 8px; flex: none; color: var(--neo-muted); font-weight: 600; white-space: nowrap; }
  .side.start { padding-inline-start: 18px; }
  .side.end { padding-inline-end: 18px; }
  .side.text { padding-inline: 16px; }
  .side.text.start { border-inline-end: 1px solid var(--neo-edge); }
  .side.text.end { border-inline-start: 1px solid var(--neo-edge); }
  .side.empty { display: none; }
  .start:not(.text, .empty) ~ .control #control { padding-inline-start: 10px; }
  .inside { display: grid; place-items: center; align-self: center; flex: none; width: 44px; height: 44px; margin-inline-end: 4px; padding: 0; border: 0; border-radius: 13px; background: none; cursor: pointer; }
  .inside:active { color: var(--neo-accent); }
  .inside:disabled { cursor: not-allowed; }
  .float .label, .inset .label { position: absolute; inset-inline-start: 13px; z-index: 1; margin: 0; padding: 0 5px; border-radius: 6px; color: var(--neo-muted); pointer-events: none; white-space: nowrap; max-width: calc(100% - 26px); overflow: hidden; text-overflow: ellipsis; }
  .float .line { margin-top: 6px; }
  .float .label { top: 14px; line-height: 22px; transform-origin: 0 50%; transition: transform var(--neo-move) var(--neo-ease), color var(--neo-press); }
  .float:dir(rtl) .label { transform-origin: 100% 50%; }
  .float.filled .label, .float .control:focus-within .label { transform: translateY(-26px) scale(.88); background: var(--neo-ground); }
  .float .control:focus-within .label { color: var(--neo-accent); }
  .float:not(.filled) .control:not(:focus-within) #control::placeholder { color: transparent; }
  .start:not(.text, .empty) ~ .control .label { inset-inline-start: 5px; }
  .inset .box { min-height: 66px; }
  .inset .label { top: 9px; font-size: 14px; line-height: 20px; }
  .inset #control { padding-top: 24px; }
  @media (forced-colors: active) { .wrong .box { border-width: 2px; } }
`;

/**
 * Base for everything that is filled in. It holds a native control, and lets that decide whether the value is fine.
 * So the rules, and the words when one is broken, are the browser's own.
 */
export abstract class NeoEntry extends LitElement {
  static readonly formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  protected readonly internals: ElementInternals = this.attachInternals();

  /** It exists from the start, so that it can be asked at any time. */
  protected abstract readonly native: Native;

  /** What belongs in it. */
  @property() label = '';

  /** Help below it. */
  @property() hint = '';

  /** What is wrong, when your app found out. It takes the place of the hint. */
  @property() error = '';

  /** How to put it right, when the value breaks a rule. Without it, the browser says it in its own words. */
  @property() fix = '';

  /** Its name in form data. */
  @property({ reflect: true }) name = '';

  /** The form cannot be sent without it. */
  @property({ type: Boolean }) required = false;

  /** Turns it off. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private disabledByForm = false;

  /** Nobody likes to be told off before they are done: complaints wait until the user leaves. */
  @state() private shown = false;
  #touched = false;

  constructor() {
    super();
    // The form was sent too early. The browser moves there and says why; the words stay once the user leaves.
    this.addEventListener('invalid', () => { this.#touched = true; });
    this.addEventListener('input', () => { this.#touched = true; });
    this.addEventListener('focusout', () => { if (this.#touched) this.shown = true; });
  }

  protected get inactive(): boolean { return this.disabled || this.disabledByForm; }

  /** Brings the native control up to date. */
  protected abstract prepare(): void;

  protected abstract get formValue(): string | FormData | null;

  /** What the browser keeps to bring it back later, when that is not the form value. */
  protected get formState(): string | null { return typeof this.formValue === 'string' ? this.formValue : null; }

  /** Where the browser puts its message. */
  protected get anchor(): HTMLElement { return this.native; }

  // Not with the next render but at once: a handler may ask the form straight away.
  override requestUpdate(...args: Parameters<LitElement['requestUpdate']>): void {
    super.requestUpdate(...args);
    if (args[0] !== undefined && this.native) this.sync();
  }

  protected sync(): void {
    const { native, anchor } = this;
    native.required = this.required;
    native.disabled = this.inactive;
    this.prepare();
    this.internals.setFormValue(this.formValue, this.formState);
    if (this.#fine) this.internals.setValidity({});
    else this.internals.setValidity(native.validity, this.#words, anchor.getRootNode() === this.shadowRoot ? anchor : undefined);
  }

  /** What cannot be changed does not hold the form back either. */
  get #fine(): boolean { return !this.native.willValidate || this.native.validity.valid; }

  get #words(): string { return (!this.native.validity.customError && this.fix) || this.native.validationMessage || '?'; }

  /** Call when the user changed the value. */
  protected tell(...types: ('input' | 'change')[]): void {
    this.#touched = true;
    for (const type of types) this.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
  }

  /** The form this belongs to. */
  get form(): HTMLFormElement | null { return this.internals.form; }
  get validity(): ValidityState { return this.internals.validity; }
  get validationMessage(): string { return this.internals.validationMessage; }
  get willValidate(): boolean { return this.internals.willValidate; }
  checkValidity(): boolean { return this.internals.checkValidity(); }
  reportValidity(): boolean { return this.internals.reportValidity(); }

  /** A rule of your own: the form cannot be sent until you call it again with ''. */
  setCustomValidity(message: string): void {
    this.native.setCustomValidity(message);
    this.sync();
    this.requestUpdate();
  }

  formDisabledCallback(disabled: boolean): void { this.disabledByForm = disabled; }

  formResetCallback(): void {
    this.#touched = false;
    this.shown = false;
    this.restore(null);
  }

  formStateRestoreCallback(state: unknown): void { this.restore(typeof state === 'string' ? state : ''); }

  /** Takes a value from form data, or with null the one from the attribute. */
  protected abstract restore(state: string | null): void;

  protected get wrong(): boolean { return !!this.error || (this.shown && !this.#fine); }

  protected override firstUpdated(): void {
    this.native.id = 'control';
    this.sync();
  }

  protected override updated(): void {
    setAttr(this.native, 'aria-invalid', this.wrong ? 'true' : null);
  }

  /** The line below: what is wrong, or else the hint. */
  protected message(): TemplateResult {
    return html`<div id="message" class="message" aria-live="polite">${this.error || (this.wrong ? this.#words : this.hint)}</div>`;
  }
}

/** Base for what has a sunk box with a native control in it. */
export abstract class NeoBox extends NeoEntry {
  /** Where the label goes. Hidden ones are still read out. */
  @property({ attribute: 'label-style' }) labelStyle: 'above' | 'float' | 'inset' | 'hidden' = 'above';

  /** Whether a floating label has to make room. */
  protected get filled(): boolean { return this.native.value !== ''; }

  protected override firstUpdated(): void {
    super.firstUpdated();
    this.native.setAttribute('aria-describedby', 'message');
    // input crosses the shadow boundary by itself, change does not.
    this.native.addEventListener('change', () => this.tell('change'));
    this.native.addEventListener('keydown', (event) => {
      if ((event as KeyboardEvent).key === 'Enter' && !(event as KeyboardEvent).isComposing && this.native instanceof HTMLInputElement) this.#send();
    });
  }

  /** Enter sends the form, as it does from a native input: by pressing its first submit button. */
  #send(): void {
    const { form } = this;
    if (!form) return;
    const button = [...form.elements].find((one) => one.matches('button:not([type]), button[type=submit], input[type=submit], neo-button[type=submit]')) as HTMLButtonElement | undefined;
    if (!button) form.requestSubmit();
    else if (!button.matches(':disabled')) button.click();
  }

  protected override updated(): void {
    super.updated();
    setAttr(this.native, 'aria-label', this.label ? (this.labelStyle === 'hidden' ? this.label : null) : this.getAttribute('aria-label'));
  }

  #onBox(event: MouseEvent): void {
    if (event.target === event.currentTarget || (event.target as Element).closest('.side')) this.native.focus();
  }

  protected frame(o: { left?: unknown; before?: unknown; after?: unknown; right?: unknown; below?: unknown } = {}): TemplateResult {
    const label = this.label && this.labelStyle !== 'hidden' ? html`<label class="label" for="control">${this.label}</label>` : nothing;
    const above = this.labelStyle === 'above';
    return html`<div class=${classMap({ entry: true, [this.labelStyle]: true, filled: this.filled, wrong: this.wrong, off: this.inactive })}>
      ${above ? label : nothing}
      <div class="line">${o.left ?? nothing}<div class="box" @click=${this.#onBox}>${o.before ?? nothing}<div class="control">${above ? nothing : label}${this.native}</div>${o.after ?? nothing}</div>${o.right ?? nothing}</div>
      ${o.below ?? nothing}
      ${this.message()}
    </div>`;
  }
}

/** Base for what is typed as text. */
export abstract class NeoTyped extends NeoBox {
  protected abstract override readonly native: HTMLInputElement | HTMLTextAreaElement;

  #value = '';

  /** The text. The attribute is the starting value. */
  @property()
  get value(): string { return this.#value; }
  set value(next: string) {
    const old = this.#value;
    this.#value = String(next ?? '');
    this.requestUpdate('value', old);
  }

  /** An example of what to type. It is no replacement for a label. */
  @property() placeholder = '';

  /** It can be read and copied, but not changed. */
  @property({ type: Boolean }) readonly = false;

  /** The fewest characters. */
  @property({ type: Number }) minlength: number | undefined;

  /** The most characters. Typing stops there. */
  @property({ type: Number }) maxlength: number | undefined;

  /** Tells the browser what it may fill in, for example "email" or "new-password". */
  @property() autocomplete = '';

  protected override get formValue(): string { return this.#value; }

  protected override prepare(): void {
    const { native } = this;
    native.placeholder = this.placeholder;
    native.readOnly = this.readonly;
    setAttr(native, 'minlength', this.minlength === undefined ? null : String(this.minlength));
    setAttr(native, 'maxlength', this.maxlength === undefined ? null : String(this.maxlength));
    setAttr(native, 'autocomplete', this.autocomplete || null);
    if (native.value !== this.#value) native.value = this.#value;
  }

  protected override restore(state: string | null): void { this.value = state ?? this.getAttribute('value') ?? ''; }

  protected override firstUpdated(): void {
    super.firstUpdated();
    // The app's own listeners come later, and already find the new value.
    this.native.addEventListener('input', () => { this.value = this.native.value; });
  }

  /** Marks the text, as for a native input. */
  select(): void { this.native.select(); }
}
