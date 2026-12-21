import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp } from './format.js';
import './icon.js';
import { optionOf, type NeoOption } from './list.js';
import { sayStyles } from './parts.js';
import './segmented.js';
import { base, card, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * A coffee maker. Choose the drink, then how strong: tap a bean, or slide a finger along them.
 *
 * @element neo-brewer
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while sliding
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoBrewer extends NeoDevice {
  static override styles = [base, card, innerFocus, sayStyles, css`
    .head { display: flex; align-items: center; gap: 20px; }
    .cup { display: grid; flex: none; place-items: center; width: 92px; height: 92px; border-radius: 50%; box-shadow: var(--neo-sunk-2); color: var(--neo-ink); }
    .cup neo-icon { width: 44px; height: 44px; transition: transform var(--neo-move) var(--neo-ease); }
    :host([brewing]) .cup { color: var(--neo-accent); }
    .say b { font-size: 26px; }
    neo-segmented { margin: 20px 0 14px; }
    .strength { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; }
    .beans { display: flex; gap: 8px; padding: 2px; border-radius: 30px; cursor: pointer; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
    .bean { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--neo-ground); box-shadow: var(--neo-raised-1); transition: box-shadow var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease); }
    .bean i { width: 11px; height: 15px; border-radius: 50%; background: var(--neo-muted); rotate: 30deg; transition: background-color var(--neo-move); }
    .bean.on { box-shadow: var(--neo-sunk-1); }
    .bean.on i { background: #b8641a; }
    .held .bean.on { transform: scale(.94); }
    .beans[aria-disabled=true] { cursor: not-allowed; }
    .beans[aria-disabled=true] .bean { box-shadow: none; border: 1px dashed var(--neo-edge); }
    .go { display: flex; margin-top: 18px; }
    @media (forced-colors: active) { .bean.on i { forced-color-adjust: none; background: Highlight; } }
  `];

  /** The drinks it makes: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) drinks: NeoOption[] = [];

  /** The chosen drink, one of drinks. */
  @property() drink = '';

  /** How strong, from 1 to strengths. */
  @property({ type: Number }) strength = 3;

  /** How many strengths there are. */
  @property({ type: Number }) strengths = 5;

  /** A line below the drink, for example "120 ml". Without it, the strength. */
  @property() note = '';

  /** It is making the drink now. */
  @property({ type: Boolean, reflect: true }) brewing = false;

  @state() private held = false;
  #before = 0;

  #at(event: PointerEvent): number {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const part = (event.clientX - box.left) / box.width;
    const rtl = getComputedStyle(this).direction === 'rtl';
    return clamp(Math.ceil((rtl ? 1 - part : part) * this.strengths), 1, this.strengths);
  }

  #set(value: number): void {
    if (value !== this.strength) this.commit('strength', value, 'input');
  }

  #down(event: PointerEvent): void {
    if (event.button || this.disabled) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.#before = this.strength;
    this.held = true;
    this.#set(this.#at(event));
  }

  #up(keep: boolean): void {
    if (!this.held) return;
    this.held = false;
    if (!keep) this.#set(this.#before);
    else if (this.strength !== this.#before) this.commit('strength', this.strength, 'change');
  }

  #key(event: KeyboardEvent): void {
    const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const by = { ArrowRight: rtl, ArrowLeft: -rtl, ArrowUp: 1, ArrowDown: -1, Home: -Infinity, End: Infinity }[event.key];
    if (!by || this.disabled) return;
    event.preventDefault();
    const next = clamp(this.strength + by, 1, this.strengths);
    if (next !== this.strength) this.commitOnce('strength', next);
  }

  protected override render() {
    const drink = (event: Event) => this.take('drink', event);
    const chosen = this.drinks.map(optionOf).find((one) => one.value === this.drink);
    const strength = fill(texts.strengthOfMax, { value: this.strength, max: this.strengths });
    return html`
      <div class="head">
        <span class="cup" aria-hidden="true"><neo-icon name="coffee"></neo-icon></span>
        <div class="say" aria-live="polite"><b>${this.brewing ? texts.brewing : chosen?.label ?? this.label}</b><span>${this.note || strength}</span></div>
      </div>
      ${this.drinks.length > 1 ? html`<neo-segmented label=${texts.drink} .options=${this.drinks} .value=${this.drink} ?disabled=${this.disabled || this.brewing} @input=${drink} @change=${drink}></neo-segmented>` : nothing}
      <div class="strength">
        <span id="strength">${texts.strengthOf}</span>
        <div class="beans ${this.held ? 'held' : ''}" role="slider" tabindex=${this.disabled ? -1 : 0} aria-labelledby="strength" aria-disabled=${this.disabled ? 'true' : nothing}
          aria-valuemin="1" aria-valuemax=${this.strengths} aria-valuenow=${this.strength} aria-valuetext=${strength}
          @pointerdown=${this.#down} @pointermove=${(event: PointerEvent) => { if (this.held) this.#set(this.#at(event)); }} @pointerup=${() => this.#up(true)} @pointercancel=${() => this.#up(false)} @keydown=${this.#key}>
          ${Array.from({ length: this.strengths }, (_, i) => html`<span class="bean ${i < this.strength ? 'on' : ''}"><i></i></span>`)}
        </div>
      </div>
      <neo-button class="go" variant=${this.brewing ? 'default' : 'primary'} ?disabled=${this.disabled} @click=${() => this.commitOnce('brewing', !this.brewing)}>${this.brewing ? texts.stop : texts.brew}</neo-button>`;
  }
}

define('neo-brewer', NeoBrewer);

declare global {
  interface HTMLElementTagNameMap { 'neo-brewer': NeoBrewer }
}
