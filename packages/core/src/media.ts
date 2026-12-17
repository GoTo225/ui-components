import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import './icon.js';
import './menu-item.js';
import './menu.js';
import type { NeoSelectDetail } from './menu.js';
import { optionOf, type NeoOption } from './segmented.js';
import './slider.js';
import type { NeoSlider } from './slider.js';
import { base, card, innerFocus } from './styles.js';
import { texts } from './texts.js';

/**
 * Controls a speaker or a TV.
 *
 * @element neo-media
 * @slot cover - The picture: an img
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 * @fires {CustomEvent<void>} neo-previous - The user wants the one before
 * @fires {CustomEvent<void>} neo-next - The user wants the next one
 */
export class NeoMedia extends NeoDevice {
  static override styles = [base, card, innerFocus, css`
    .top { display: flex; align-items: center; gap: 18px; }
    .cover { display: grid; flex: none; place-items: center; width: 92px; height: 92px; overflow: hidden; border-radius: 20px; color: var(--neo-muted); box-shadow: var(--neo-raised-1); }
    .cover neo-icon { width: 32px; height: 32px; }
    ::slotted([slot=cover]) { width: 92px; height: 92px; object-fit: cover; }
    .say { min-width: 0; line-height: 1.5; overflow-wrap: anywhere; }
    b { display: block; font-size: 18px; font-weight: 700; }
    .say span { display: block; color: var(--neo-muted); }
    .say .status { color: var(--neo-accent); font-size: 14px; font-weight: 600; }
    .keys { display: flex; align-items: center; justify-content: center; gap: 20px; margin: 18px 0 8px; }
    .play {
      display: grid;
      place-items: center;
      width: 64px;
      height: 64px;
      padding: 0;
      border: 1px solid transparent;
      border-radius: 50%;
      background: var(--neo-accent);
      color: var(--neo-on-accent);
      box-shadow: var(--neo-raised-1);
      cursor: pointer;
      transition: transform var(--neo-move) var(--neo-ease), box-shadow var(--neo-move);
    }
    .play:active { transform: scale(.95); transition-duration: var(--neo-press); }
    .play:disabled { transform: none; border: 1px dashed var(--neo-edge); background: none; box-shadow: none; color: var(--neo-muted); cursor: not-allowed; }
    .play neo-icon { width: 24px; height: 24px; }
    neo-menu { display: block; margin-top: 6px; }
    neo-menu neo-button { display: flex; }
    .output { flex: 1; min-width: 0; overflow: hidden; text-align: start; text-overflow: ellipsis; white-space: nowrap; }
  `];

  /** What is playing. */
  @property() heading = '';

  /** Who it is by. */
  @property() note = '';

  /** A line below, for example "Playing on Kitchen speaker". */
  @property() status = '';

  /** Whether it is playing. */
  @property({ type: Boolean, reflect: true }) playing = false;

  /** How loud, from 0 to 100. */
  @property({ type: Number }) volume = 0;

  /** Where it plays, one of outputs. */
  @property() output = '';

  /** Where it can play: strings, or objects with value and label. Without any, there is no choice. As an attribute it is JSON. */
  @property({ type: Array }) outputs: NeoOption[] = [];

  #say(name: 'neo-previous' | 'neo-next'): void {
    this.dispatchEvent(new CustomEvent<void>(name, { bubbles: true, composed: true }));
  }

  #choose(event: CustomEvent<NeoSelectDetail>): void {
    event.stopPropagation();
    if (event.detail.value !== this.output) this.commitOnce('output', event.detail.value);
  }

  protected override render() {
    const outputs = this.outputs.map(optionOf);
    const output = outputs.find((one) => one.value === this.output);
    const stop = (event: Event) => event.stopPropagation();
    return html`
      <div class="top">
        <div class="cover"><slot name="cover"><neo-icon name="speaker"></neo-icon></slot></div>
        <div class="say" aria-live="polite"><b>${this.heading}</b>${this.note ? html`<span>${this.note}</span>` : nothing}${this.status ? html`<span class="status">${this.status}</span>` : nothing}</div>
      </div>
      <div class="keys">
        <neo-button icon-only aria-label=${texts.previous} ?disabled=${this.disabled} @click=${() => this.#say('neo-previous')}><neo-icon name="previous"></neo-icon></neo-button>
        <button type="button" class="play" aria-label=${this.playing ? texts.pause : texts.play} ?disabled=${this.disabled} @click=${() => this.commitOnce('playing', !this.playing)}><neo-icon name=${this.playing ? 'pause' : 'play'}></neo-icon></button>
        <neo-button icon-only aria-label=${texts.next} ?disabled=${this.disabled} @click=${() => this.#say('neo-next')}><neo-icon name="next"></neo-icon></neo-button>
      </div>
      <neo-slider label=${texts.volume} unit="%" .value=${this.volume} ?disabled=${this.disabled}
        @input=${(event: Event) => this.commit('volume', (event.target as NeoSlider).value, 'input', event)}
        @change=${(event: Event) => this.commit('volume', (event.target as NeoSlider).value, 'change', event)}></neo-slider>
      ${outputs.length ? html`<neo-menu @neo-select=${this.#choose} @neo-open=${stop} @neo-close=${stop}>
        <neo-button slot="trigger" aria-label=${`${texts.output} ${output?.label ?? ''}`} ?disabled=${this.disabled}><neo-icon name="speaker"></neo-icon><span class="output">${output?.label ?? texts.output}</span><neo-icon name="down"></neo-icon></neo-button>
        ${outputs.map((one) => html`<neo-menu-item value=${one.value} ?disabled=${one.disabled}><neo-icon slot="icon" name=${one.value === this.output ? 'check' : 'speaker'}></neo-icon>${one.label}</neo-menu-item>`)}
      </neo-menu>` : nothing}`;
  }
}

define('neo-media', NeoMedia);

declare global {
  interface HTMLElementTagNameMap { 'neo-media': NeoMedia }
}
