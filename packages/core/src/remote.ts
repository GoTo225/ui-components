import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import './icon.js';
import { chooser, chooserStyles } from './parts.js';
import type { NeoOption } from './segmented.js';
import { base, card, innerFocus } from './styles.js';
import { texts } from './texts.js';

/** The keys of a remote control. */
export type NeoRemoteKey = 'up' | 'down' | 'left' | 'right' | 'ok' | 'back' | 'home' | 'menu' | 'louder' | 'quieter' | 'channel-up' | 'channel-down';

export interface NeoRemoteDetail { value: NeoRemoteKey }

/** These repeat while they are held, as on the remote in your hand. */
const REPEAT: NeoRemoteKey[] = ['up', 'down', 'left', 'right', 'louder', 'quieter', 'channel-up', 'channel-down'];
const WAIT = 450;
const PACE = 140;

/**
 * The remote control of a TV, a streaming box, a receiver or a game console.
 *
 * @element neo-remote
 * @fires {CustomEvent<NeoChangeDetail>} input - The user changed power, mute or source
 * @fires {CustomEvent<NeoChangeDetail>} change - The user changed power, mute or source. The detail says which
 * @fires {CustomEvent<NeoRemoteDetail>} neo-press - A key was pressed, again and again while it is held. The detail says which
 */
export class NeoRemote extends NeoDevice {
  static override styles = [base, card, innerFocus, chooserStyles, css`
    button { display: grid; place-items: center; width: 100%; height: 100%; padding: 0; border: 0; background: none; cursor: pointer; -webkit-touch-callout: none; transition: color var(--neo-press), transform var(--neo-move) var(--neo-ease), box-shadow var(--neo-move); }
    button:active { color: var(--neo-accent); transform: scale(.93); transition-duration: var(--neo-press); }
    button:disabled { color: var(--neo-muted); transform: none; cursor: not-allowed; }
    button neo-icon { width: 24px; height: 24px; }
    .top { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; }
    .top b { min-width: 0; font-size: 18px; font-weight: 700; overflow-wrap: anywhere; }
    .lit { color: var(--neo-accent); }
    .pad { display: grid; grid-template: repeat(3, 1fr) / repeat(3, 1fr); width: 216px; max-width: 100%; aspect-ratio: 1; margin: 16px auto 20px; border-radius: 50%; box-shadow: var(--neo-raised-2); direction: ltr; }
    .pad button { border-radius: 24px; }
    .up { grid-area: 1 / 2; }
    .left { grid-area: 2 / 1; }
    .ok { grid-area: 2 / 2; }
    .right { grid-area: 2 / 3; }
    .down { grid-area: 3 / 2; }
    .pad .ok { border-radius: 50%; font-size: 17px; font-weight: 800; box-shadow: var(--neo-sunk-1); }
    .pad .ok:disabled, .pad.idle { border: 1px dashed var(--neo-edge); box-shadow: none; }
    .keys { display: flex; justify-content: center; gap: 20px; }
    .rockers { display: grid; grid-template-columns: 1fr 1fr 1fr; align-items: center; justify-items: center; margin-top: 20px; }
    .rocker { display: grid; grid-template-rows: 52px auto 52px; width: 64px; border-radius: 32px; text-align: center; box-shadow: var(--neo-raised-1); }
    .rocker span { color: var(--neo-muted); font-size: 13px; font-weight: 600; line-height: 1.4; }
    .idle.rocker { border: 1px dashed var(--neo-edge); box-shadow: none; }
    .middle { grid-column: 2; }
    .chooser { margin-top: 20px; }
    @media (forced-colors: active) { .pad, .rocker, .pad .ok { border: 1px solid CanvasText; } }
  `];

  /** Whether the device is on. While it is off, only power works. Leave it out if it cannot be switched. */
  @property({ type: Boolean }) on: boolean | undefined;

  /** Silent for now. */
  @property({ type: Boolean, reflect: true }) muted = false;

  /** Shows the keys for the channel. */
  @property({ type: Boolean }) channels = false;

  /** Where the picture comes from, one of sources. */
  @property() source = '';

  /** Where it can come from: strings, or objects with value and label. Without any, there is no choice. As an attribute it is JSON. */
  @property({ type: Array }) sources: NeoOption[] = [];

  #timer = 0;
  #repeated = false;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#release();
  }

  #press(value: NeoRemoteKey): void {
    this.dispatchEvent(new CustomEvent<NeoRemoteDetail>('neo-press', { detail: { value }, bubbles: true, composed: true }));
  }

  #hold(value: NeoRemoteKey, event: PointerEvent): void {
    this.#release();
    this.#repeated = false;
    if (event.button || !REPEAT.includes(value)) return;
    const again = () => {
      // Switched off while a finger was still on it.
      if (this.#idle) return;
      this.#repeated = true;
      this.#press(value);
      this.#timer = window.setTimeout(again, PACE);
    };
    this.#timer = window.setTimeout(again, WAIT);
  }

  #release = (): void => { clearTimeout(this.#timer); };

  /** The click after a long press is the end of it, not one more. */
  #click(value: NeoRemoteKey): void {
    if (!this.#repeated) this.#press(value);
    this.#repeated = false;
  }

  get #idle(): boolean { return this.disabled || this.on === false; }

  protected override render() {
    const idle = this.#idle;
    const key = (value: NeoRemoteKey, label: string, icon: string) => html`<button type="button" class=${value} aria-label=${label} ?disabled=${idle}
      @pointerdown=${(event: PointerEvent) => this.#hold(value, event)} @pointerup=${this.#release} @pointerleave=${this.#release} @pointercancel=${this.#release}
      @contextmenu=${(event: Event) => event.preventDefault()} @click=${() => this.#click(value)}>${icon ? html`<neo-icon name=${icon}></neo-icon>` : label}</button>`;
    const small = (value: NeoRemoteKey, label: string, icon: string) => html`<neo-button icon-only aria-label=${label} ?disabled=${idle} @click=${() => this.#press(value)}><neo-icon name=${icon}></neo-icon></neo-button>`;
    const rocker = (name: string, up: unknown, down: unknown) => html`<div class="rocker ${idle ? 'idle' : ''}" role="group" aria-label=${name}>${up}<span aria-hidden="true">${name}</span>${down}</div>`;
    return html`
      ${this.label || this.on !== undefined ? html`<div class="top"><b>${this.label}</b>${this.on === undefined ? nothing : html`<neo-button icon-only aria-label=${texts.power} aria-pressed=${this.on} ?disabled=${this.disabled} @click=${() => this.commitOnce('on', !this.on)}><neo-icon class=${this.on && !this.disabled ? 'lit' : ''} name="power"></neo-icon></neo-button>`}</div>` : nothing}
      <div class="pad ${idle ? 'idle' : ''}">${key('up', texts.up, 'up')}${key('left', texts.left, 'left')}${key('ok', texts.ok, '')}${key('right', texts.right, 'right')}${key('down', texts.down, 'down')}</div>
      <div class="keys">${small('back', texts.back, 'back')}${small('home', texts.home, 'home')}${small('menu', texts.menu, 'menu')}</div>
      <div class="rockers">
        ${rocker(texts.volume, key('louder', texts.louder, 'plus'), key('quieter', texts.quieter, 'minus'))}
        <neo-button class="middle" icon-only aria-label=${texts.mute} aria-pressed=${this.muted} ?disabled=${idle} @click=${() => this.commitOnce('muted', !this.muted)}><neo-icon name=${this.muted ? 'mute' : 'sound'}></neo-icon></neo-button>
        ${this.channels ? rocker(texts.channel, key('channel-up', texts.channelUp, 'up'), key('channel-down', texts.channelDown, 'down')) : nothing}
      </div>
      ${this.sources.length ? chooser({ label: texts.source, options: this.sources, value: this.source, disabled: idle, icon: 'source', pick: (value) => this.commitOnce('source', value) }) : nothing}`;
  }
}

define('neo-remote', NeoRemote);

declare global {
  interface HTMLElementTagNameMap { 'neo-remote': NeoRemote }
}
