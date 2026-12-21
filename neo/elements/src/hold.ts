import { css, html, nothing, type ReactiveController, type ReactiveControllerHost, type TemplateResult } from 'lit';
import './icon.js';

/** How long a press must last before it counts. */
export const HOLD = 650;

/**
 * Press and hold to confirm something that cannot be taken back, such as lighting a fire.
 * Letting go early does nothing. Keys hold the same way. Screen readers press without pointer
 * or keys and cannot hold; they do not press by accident either, so their press counts at once.
 */
export class Hold implements ReactiveController {
  holding = false;
  #timer = 0;
  /** The press that completed a hold ends in a click; that one must not count again. */
  #done = false;
  #keys = false;

  constructor(private readonly host: ReactiveControllerHost, private readonly done: () => void, private readonly ready: () => boolean = () => true) {
    host.addController(this);
  }

  hostDisconnected(): void { this.stop(); }

  #start(): void {
    if (this.holding || !this.ready()) return;
    this.holding = true;
    this.host.requestUpdate();
    this.#timer = window.setTimeout(() => {
      this.stop();
      this.#done = true;
      this.done();
    }, HOLD);
  }

  readonly stop = (): void => {
    clearTimeout(this.#timer);
    if (!this.holding) return;
    this.holding = false;
    this.host.requestUpdate();
  };

  readonly down = (event: PointerEvent): void => {
    if (event.button) return;
    this.#done = false;
    this.#keys = false;
    this.#start();
  };

  readonly keydown = (event: KeyboardEvent): void => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (event.repeat) return;
    this.#done = false;
    this.#keys = true;
    this.#start();
  };

  readonly click = (event: MouseEvent): void => {
    if (this.#done) { this.#done = false; return; }
    if (event.detail === 0 && !this.#keys && this.ready()) this.done();
    this.#keys = false;
  };

  readonly blur = (): void => {
    this.stop();
    this.#done = false;
  };
}

export const holdStyles = css`
  .hold {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 48px;
    padding: 0 22px;
    overflow: hidden;
    border: 1px solid transparent;
    border-radius: var(--neo-radius);
    background: var(--neo-ground);
    color: var(--neo-ink);
    font: inherit;
    font-size: 15px;
    font-weight: 700;
    line-height: 1.3;
    box-shadow: var(--neo-raised-1);
    cursor: pointer;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    transition: box-shadow var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease);
  }
  .hold.primary { background: var(--neo-accent); color: var(--neo-on-accent); }
  .hold:active { transform: scale(.975); box-shadow: var(--neo-sunk-1); }
  .hold:disabled { transform: none; border: 1px dashed var(--neo-edge); box-shadow: none; color: var(--neo-muted); cursor: not-allowed; }
  .hold:disabled.primary { background: transparent; }
  .hold > span, .hold > neo-icon { position: relative; }
  /* Fills from where reading starts while held; a full sweep does it. */
  .hold .sweep {
    position: absolute;
    inset: 0;
    background: color-mix(in srgb, var(--neo-accent) 26%, transparent);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--neo-move) var(--neo-ease);
  }
  :host(:dir(rtl)) .hold .sweep { transform-origin: right; }
  .hold.primary .sweep { background: color-mix(in srgb, var(--neo-on-accent) 30%, transparent); }
  .hold.holding .sweep { transform: scaleX(1); transition: transform ${HOLD}ms linear; }
  @media (forced-colors: active) { .hold { border-color: ButtonText; } .hold .sweep { forced-color-adjust: none; background: Highlight; opacity: .5; } }
`;

/** A button that must be held. The words say so, for example "Hold to light". */
export function holdButton(hold: Hold, o: { text: string; label?: string; icon?: string; primary?: boolean; disabled?: boolean; part?: string }): TemplateResult {
  return html`<button type="button" part=${o.part ?? nothing} class="hold ${o.primary ? 'primary' : ''} ${hold.holding ? 'holding' : ''}" aria-label=${o.label ?? nothing} ?disabled=${o.disabled}
    @pointerdown=${hold.down} @pointerup=${hold.stop} @pointerleave=${hold.stop} @pointercancel=${hold.stop} @click=${hold.click}
    @keydown=${hold.keydown} @keyup=${hold.stop} @blur=${hold.blur} @contextmenu=${(event: Event) => event.preventDefault()}>
    <i class="sweep" aria-hidden="true"></i>${o.icon ? html`<neo-icon name=${o.icon}></neo-icon>` : nothing}<span>${o.text}</span>
  </button>`;
}
