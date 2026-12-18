import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import './icon.js';
import { base, glass } from './styles.js';
import { texts } from './texts.js';

/**
 * A camera or a doorbell. Put a video or an img inside; a video is paused and continued for you.
 * Answering a ring sets talking, ignoring it does not. Both end ringing.
 *
 * @element neo-camera
 * @slot - The picture: a video or an img
 * @fires {CustomEvent<NeoChangeDetail>} input - The user changed something
 * @fires {CustomEvent<NeoChangeDetail>} change - The user changed something. The detail says what
 * @fires {CustomEvent<void>} neo-snapshot - The user wants to keep this picture
 */
export class NeoCamera extends NeoDevice {
  static override styles = [base, glass, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.5; }
    .view { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 12px; min-height: 290px; padding: 14px; overflow: hidden; border-radius: 28px; background: #22302C; box-shadow: var(--neo-raised-2); }
    :host([flat]) .view { box-shadow: none; }
    ::slotted(*) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .none { position: absolute; inset: 0; display: grid; place-items: center; color: #AEBDB7; }
    .none neo-icon { width: 44px; height: 44px; }
    .glass { position: relative; --neo-ground: var(--neo-glass-hover); }
    .badge { display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 0 16px; border-radius: 18px; font-size: 15px; font-weight: 700; }
    .dot { width: 10px; height: 10px; border-radius: 50%; background: #D3341A; }
    .ring { align-self: stretch; padding: 14px 20px; animation: in var(--neo-open) var(--neo-ease); }
    .ring p { display: flex; align-items: center; gap: 10px; margin: 0 0 10px; font-weight: 700; }
    .ring div { display: flex; flex-wrap: wrap; gap: 10px; }
    @keyframes in { from { opacity: 0; transform: translateY(-8px); } }
    .keys { display: flex; gap: 8px; align-self: center; margin-top: auto; padding: 8px; border-radius: 32px; }
    .keys neo-button { border-radius: 50%; }
    .keys .on { --neo-ground: var(--neo-accent); --neo-ink: var(--neo-on-accent); }
    .note { margin-top: 10px; color: var(--neo-muted); font-size: 15px; overflow-wrap: anywhere; }
    @media (forced-colors: active) { .view { border: 1px solid CanvasText; } }
  `];

  /** A line below, for example "Front door, updated just now". */
  @property() note = '';

  /** The picture stands still. */
  @property({ type: Boolean, reflect: true }) paused = false;

  /** Your microphone is on. */
  @property({ type: Boolean, reflect: true }) talking = false;

  /** Someone rang. */
  @property({ type: Boolean, reflect: true }) ringing = false;

  /** There is no way to talk, only to look. */
  @property({ type: Boolean, attribute: 'view-only' }) viewOnly = false;

  /** It cannot be reached. */
  @property({ type: Boolean, reflect: true }) offline = false;

  protected override updated(changed?: PropertyValues<this>): void {
    super.updated();
    // Not on the first render: whether a video starts by itself is up to the page.
    if (!changed?.has('paused') || changed.get('paused') === undefined) return;
    for (const video of this.querySelectorAll<HTMLVideoElement>(':scope > video')) {
      if (this.paused) video.pause();
      else void video.play().catch(() => { /* The browser refuses, for example without a source. */ });
    }
  }

  #answer(talk: boolean): void {
    if (talk) this.commitOnce('talking', true);
    this.commitOnce('ringing', false);
    // The button is gone now. Keyboard users go on at the controls.
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('.keys neo-button')?.focus());
  }

  protected override render() {
    const off = this.disabled || this.offline;
    const state = this.offline ? texts.offline : this.paused ? texts.paused : texts.live;
    return html`
      <div class="view">
        <slot ?hidden=${this.offline}><span class="none"><neo-icon name="camera"></neo-icon></span></slot>
        ${this.offline ? html`<span class="none"><neo-icon name="warning"></neo-icon></span>` : nothing}
        <div class="glass badge" role="status">${!this.offline && !this.paused ? html`<span class="dot"></span>` : nothing}${state}</div>
        <div role="alert" style="display: contents">${this.ringing && !off ? html`<div class="glass ring">
          <p><neo-icon name="bell"></neo-icon>${texts.atTheDoor}</p>
          <div>${this.viewOnly ? nothing : html`<neo-button variant="primary" @click=${() => this.#answer(true)}>${texts.answer}</neo-button>`}
            <neo-button @click=${() => this.#answer(false)}>${texts.ignore}</neo-button></div>
        </div>` : nothing}</div>
        <div class="glass keys">
          <neo-button icon-only aria-label=${this.paused ? texts.play : texts.pause} ?disabled=${off} @click=${() => this.commitOnce('paused', !this.paused)}><neo-icon name=${this.paused ? 'play' : 'pause'}></neo-icon></neo-button>
          ${this.viewOnly ? nothing : html`<neo-button icon-only class=${this.talking ? 'on' : ''} aria-label=${texts.talk} aria-pressed=${String(this.talking)} ?disabled=${off} @click=${() => this.commitOnce('talking', !this.talking)}><neo-icon name="mic"></neo-icon></neo-button>`}
          <neo-button icon-only aria-label=${texts.snapshot} ?disabled=${off} @click=${() => this.dispatchEvent(new CustomEvent<void>('neo-snapshot', { bubbles: true, composed: true }))}><neo-icon name="camera"></neo-icon></neo-button>
        </div>
      </div>
      ${this.note ? html`<div class="note">${this.note}</div>` : nothing}`;
  }
}

define('neo-camera', NeoCamera);

declare global {
  interface HTMLElementTagNameMap { 'neo-camera': NeoCamera }
}
