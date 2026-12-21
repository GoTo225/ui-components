import { css, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import './icon.js';
import { chooser, chooserStyles } from './parts.js';
import './segmented.js';
import './switch.js';
import type { NeoOption } from './list.js';
import './slider.js';
import type { NeoSlider } from './slider.js';
import { base, card, innerFocus } from './styles.js';
import { texts } from './texts.js';

/**
 * Controls what is playing on a speaker, a TV, a soundbar, a receiver, a streaming box or a game console:
 * what it plays from, and how it sounds. For the keys of a TV there is neo-remote.
 *
 * @element neo-media
 * @slot cover - Your own picture, instead of the one from the picture attribute
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 * @fires {CustomEvent<void>} neo-previous - The user wants the one before
 * @fires {CustomEvent<void>} neo-next - The user wants the next one
 */
export class NeoMedia extends NeoDevice {
  static override styles = [base, card, innerFocus, chooserStyles, css`
    .top { display: flex; align-items: center; gap: 18px; }
    .cover { display: grid; flex: none; place-items: center; width: 92px; height: 92px; overflow: hidden; border-radius: 20px; color: var(--neo-muted); box-shadow: var(--neo-raised-1); }
    .cover neo-icon { width: 32px; height: 32px; }
    .cover img, ::slotted([slot=cover]) { width: 92px; height: 92px; object-fit: cover; }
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
    .volume { display: flex; align-items: center; gap: 14px; }
    .volume neo-slider { flex: 1; min-width: 0; }
    .chooser { margin-top: 6px; }
    neo-segmented { display: block; margin-top: 14px; }
    neo-switch { display: flex; margin-top: 14px; }
  `];

  /** The address of the cover picture. Without one, or when it cannot be loaded, the icon is shown. */
  @property() picture = '';

  /** Which icon stands for the device, for example "tv". */
  @property() icon = 'speaker';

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

  /** Silent for now. The volume stays what it was. */
  @property({ type: Boolean, reflect: true }) muted = false;

  /** Where it plays, one of outputs. */
  @property() output = '';

  /** Where it can play: strings, or objects with value and label. Without any, there is no choice. As an attribute it is JSON. */
  @property({ type: Array }) outputs: NeoOption[] = [];

  /** What it plays from, for example an input of a receiver or an app. One of sources. */
  @property() source = '';

  /** What it can play from: strings, or objects with value and label. Without any, there is no choice. As an attribute it is JSON. */
  @property({ type: Array }) sources: NeoOption[] = [];

  /** How it sounds, one of sounds. */
  @property() sound = '';

  /** How it can sound, for example film, music, night: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) sounds: NeoOption[] = [];

  /** Makes voices louder. Leave it out if it cannot. */
  @property({ type: Boolean }) voice: boolean | undefined;

  @state() private broken = false;

  protected override willUpdate(changes: PropertyValues<this>): void {
    if (changes.has('picture')) this.broken = false;
  }

  #say(name: 'neo-previous' | 'neo-next'): void {
    this.dispatchEvent(new CustomEvent<void>(name, { bubbles: true, composed: true }));
  }

  protected override render() {
    const take = (property: 'sound' | 'voice') => (event: Event) => this.take(property, event);
    return html`
      <div class="top">
        <div class="cover"><slot name="cover">${this.picture && !this.broken ? html`<img src=${this.picture} alt="" @error=${() => { this.broken = true; }}>` : html`<neo-icon name=${this.icon}></neo-icon>`}</slot></div>
        <div class="say" aria-live="polite"><b>${this.heading}</b>${this.note ? html`<span>${this.note}</span>` : nothing}${this.status ? html`<span class="status">${this.status}</span>` : nothing}</div>
      </div>
      <div class="keys">
        <neo-button icon-only aria-label=${texts.previous} ?disabled=${this.disabled} @click=${() => this.#say('neo-previous')}><neo-icon name="previous"></neo-icon></neo-button>
        <button type="button" class="play" aria-label=${this.playing ? texts.pause : texts.play} ?disabled=${this.disabled} @click=${() => this.commitOnce('playing', !this.playing)}><neo-icon name=${this.playing ? 'pause' : 'play'}></neo-icon></button>
        <neo-button icon-only aria-label=${texts.next} ?disabled=${this.disabled} @click=${() => this.#say('neo-next')}><neo-icon name="next"></neo-icon></neo-button>
      </div>
      <div class="volume"><neo-button icon-only aria-label=${texts.mute} aria-pressed=${this.muted} ?disabled=${this.disabled} @click=${() => this.commitOnce('muted', !this.muted)}><neo-icon name=${this.muted ? 'mute' : 'sound'}></neo-icon></neo-button>
      <neo-slider label=${texts.volume} unit="%" .value=${this.volume} ?disabled=${this.disabled}
        @input=${(event: Event) => this.commit('volume', (event.target as NeoSlider).value, 'input', event)}
        @change=${(event: Event) => this.commit('volume', (event.target as NeoSlider).value, 'change', event)}></neo-slider></div>
      ${this.sources.length ? chooser({ label: texts.source, options: this.sources, value: this.source, disabled: this.disabled, icon: 'source', pick: (value) => this.commitOnce('source', value) }) : nothing}
      ${this.sounds.length > 1 ? html`<neo-segmented label=${texts.sound} .options=${this.sounds} .value=${this.sound} ?disabled=${this.disabled} @input=${take('sound')} @change=${take('sound')}></neo-segmented>` : nothing}
      ${this.voice === undefined ? nothing : html`<neo-switch .checked=${this.voice} ?disabled=${this.disabled} @input=${take('voice')} @change=${take('voice')}>${texts.louderVoices}</neo-switch>`}
      ${this.outputs.length ? chooser({ label: texts.output, options: this.outputs, value: this.output, disabled: this.disabled, icon: this.icon, pick: (value) => this.commitOnce('output', value) }) : nothing}`;
  }
}

define('neo-media', NeoMedia);

declare global {
  interface HTMLElementTagNameMap { 'neo-media': NeoMedia }
}
