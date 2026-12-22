import { css, html, nothing, svg } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp, format } from './format.js';
import './icon.js';
import './slider.js';
import type { NeoSlider } from './slider.js';
import { base, card, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * Something that opens and closes: a blind, a curtain, a garage door, a gate, a window, an awning, a water valve,
 * the louvres of a pergola. Drag on the picture. A closet or a drawer opens with a tap and closes only while
 * held: it stops when you let go, so that it never shuts on fingers.
 *
 * @element neo-cover
 * @slot - Your own picture of the view outside
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoCover extends NeoDevice {
  static override styles = [base, card, innerFocus, css`
    .view {
      position: relative;
      height: 210px;
      overflow: hidden;
      border: 6px solid var(--neo-ground);
      border-radius: 22px;
      box-shadow: var(--neo-raised-1), inset 0 0 0 1px var(--neo-edge);
      background: linear-gradient(#8FC3DC, #C9DDE0 45%, #F4D9B8 72%, #6FB0BC 72%, #5C9DAA);
      cursor: grab;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    .sideways { touch-action: pan-y; }
    .view[aria-disabled=true] { cursor: not-allowed; filter: grayscale(.8); }
    .view svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    ::slotted(*) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
    .sheet { position: absolute; transition: height var(--neo-open) var(--neo-ease), width var(--neo-open) var(--neo-ease), transform var(--neo-open) var(--neo-ease); }
    .held .sheet { transition: none; }
    .blind, .door { inset: 0 0 auto; height: calc(100% * var(--at)); overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; }
    .blind { box-shadow: 0 2px 5px rgba(0, 0, 0, .3); }
    .blind i { flex: none; height: 15px; display: grid; align-items: center; }
    /* A tilted slat shows less of itself, and more of the view. */
    .blind i::before { content: ""; height: calc(100% * var(--slat)); min-height: 2px; background: linear-gradient(#E6ECEA, #AEBAB5); border-bottom: 1px solid #76857F; }
    .curtain { top: 0; bottom: 0; width: calc(8% + 43% * var(--at)); background: repeating-linear-gradient(90deg, #B7695B 0 7px, #A0584B 11px, #8A483D 16px, #B7695B 22px); box-shadow: 0 0 8px rgba(0, 0, 0, .35); }
    .left { left: 0; }
    .right { right: 0; }
    .door i { flex: none; height: 51px; background: linear-gradient(#E6ECEA, #C3CDC9); border-bottom: 2px solid #76857F; }
    .shutter { top: 0; bottom: 0; width: calc(7% + 43% * var(--at)); border: 7px solid #4F7869; background: repeating-linear-gradient(#6C9686 0 9px, #42685B 9px 12px); box-shadow: 0 0 8px rgba(0, 0, 0, .35); }
    .gate { inset: 24% 0 0; border: solid #35403C; border-width: 8px 8px 10px; background: repeating-linear-gradient(90deg, transparent 0 18px, #35403C 18px 25px); transform: translateX(calc(-94% * (1 - var(--at)))); }
    /* Seen from inside, it swings out. */
    .window { inset: 0; border: 12px solid #E6ECEA; background: linear-gradient(#E6ECEA 0 0) center / 8px 100% no-repeat, linear-gradient(#E6ECEA 0 0) center / 100% 8px no-repeat, linear-gradient(115deg, rgba(255, 255, 255, .34) 0 30%, rgba(255, 255, 255, .12) 30% 46%, rgba(255, 255, 255, .28) 46%); box-shadow: 0 0 0 1px #76857F, inset 0 0 0 1px #76857F; transform-origin: left; transform: perspective(900px) rotateY(calc(78deg * (1 - var(--at)))); }
    .awning {
      inset: 0 0 auto;
      height: calc(10% + 82% * (1 - var(--at)));
      background: linear-gradient(rgba(0, 0, 0, .22), transparent 40%), repeating-linear-gradient(90deg, #B7695B 0 28px, #F3EBDD 28px 56px);
      --edge: linear-gradient(#000 0 0) top / 100% calc(100% - 10px) no-repeat, radial-gradient(14px 10px at 50% 0, #000 98%, transparent) bottom left / 28px 10px repeat-x;
      -webkit-mask: var(--edge);
      mask: var(--edge);
    }
    .pipes { background: none; box-shadow: var(--neo-raised-1), inset 0 0 0 1px var(--neo-edge), var(--neo-sunk-1); touch-action: none; }
    .pipe { fill: var(--neo-ground); stroke: var(--neo-edge); stroke-width: 2; }
    .water { fill: var(--neo-water); }
    .flow { transform-box: fill-box; transform-origin: bottom; transform: scaleY(calc(1 - var(--at))); }
    .lever { transform-origin: 160px 105px; transform: rotate(calc(-90deg * var(--at))); }
    .flow, .lever { transition: transform var(--neo-open) var(--neo-ease); }
    .held .flow, .held .lever { transition: none; }
    /* The louvres of a pergola, seen from below: closed, they lie flat and cover the sky. */
    .louvres { inset: 0; display: flex; justify-content: space-around; padding: 0 4%; }
    .louvres i { width: calc(100% / 8 * (.14 + .86 * var(--at))); background: linear-gradient(90deg, #AEBAB5, #E6ECEA 45%, #C3CDC9); box-shadow: 0 0 6px rgba(0, 0, 0, .3); transition: width var(--neo-open) var(--neo-ease); }
    .held .louvres i { transition: none; }
    /* A closet or a drawer: a small picture, its name and one button. Where it is narrow, the button goes below. */
    .wrap { container-type: inline-size; }
    .small { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; grid-template-areas: "pic say go" "how how how"; align-items: center; gap: 14px 18px; }
    @container (max-width: 420px) {
      .small { grid-template-columns: auto minmax(0, 1fr); grid-template-areas: "pic say" "go go" "how how"; }
      .small .go { width: 100%; }
    }
    .small .pic { grid-area: pic; position: relative; width: 96px; height: 76px; overflow: hidden; border-radius: 18px; background: color-mix(in srgb, var(--neo-shade) 45%, var(--neo-ground)); box-shadow: var(--neo-sunk-1); perspective: 240px; }
    .small .pic span, .small .pic i, .small .pic b { position: absolute; display: block; }
    .small .pic .move { transition: transform var(--neo-open) var(--neo-ease), height var(--neo-open) var(--neo-ease), box-shadow var(--neo-open) var(--neo-ease); }
    /* Closet: a rail with clothes behind two doors that swing open on their hinges. */
    .closet .rail { top: 14px; left: 12px; right: 12px; height: 3px; border-radius: 2px; background: var(--neo-edge); }
    .closet .cloth { top: 15px; width: 12px; border-radius: 5px 5px 3px 3px; opacity: .85; }
    .closet .leaf { top: 6px; bottom: 6px; width: calc(50% - 7px); border-radius: 7px; background: var(--neo-ground); box-shadow: var(--neo-raised-1), inset 0 0 0 1px color-mix(in srgb, var(--neo-edge) 45%, transparent); backface-visibility: hidden; }
    .closet .leaf.l { left: 6px; transform-origin: left center; transform: rotateY(calc(-72deg * (1 - var(--at)))); }
    .closet .leaf.r { right: 6px; transform-origin: right center; transform: rotateY(calc(72deg * (1 - var(--at)))); }
    .closet .leaf b { top: 38%; width: 3px; height: 24%; border-radius: 2px; background: var(--neo-edge); }
    .closet .leaf.l b { right: 5px; }
    .closet .leaf.r b { left: 5px; }
    /* Drawer: a chest of three; the middle one comes out towards you and shows what is in it. */
    .drawer .front { left: 8px; right: 8px; height: 18px; border-radius: 6px; background: var(--neo-ground); box-shadow: var(--neo-raised-1), inset 0 0 0 1px color-mix(in srgb, var(--neo-edge) 45%, transparent); }
    .drawer .front b { top: 7px; left: calc(50% - 9px); width: 18px; height: 3px; border-radius: 2px; background: var(--neo-edge); }
    .drawer .one { top: 7px; }
    .drawer .two { top: 29px; z-index: 1; transform: translateY(calc(5px * (1 - var(--at)))) scale(calc(1 + .1 * (1 - var(--at)))); }
    .drawer .three { top: 51px; }
    .drawer .box { left: 11px; right: 11px; bottom: 100%; height: calc(14px * (1 - var(--at))); overflow: hidden; border-radius: 4px 4px 0 0; background: color-mix(in srgb, var(--neo-shade) 75%, var(--neo-ground)); box-shadow: inset 2px 0 0 var(--neo-ground), inset -2px 0 0 var(--neo-ground), inset 0 2px 3px rgba(0, 0, 0, .25); }
    .drawer .box i { bottom: 2px; width: 10px; height: 6px; border-radius: 2px; opacity: .85; }
    .small .say { grid-area: say; min-width: 0; overflow-wrap: break-word; hyphens: auto; }
    .small .say b { display: block; font-weight: 700; }
    .small .say span { color: var(--neo-muted); }
    .small .go { grid-area: go; }
    .small .how { grid-area: how; margin: 0; color: var(--neo-muted); font-size: 15px; }
    .shut {
      position: relative;
      min-height: 48px;
      padding: 0 20px;
      border: 1px solid transparent;
      border-radius: var(--neo-radius);
      background: var(--neo-ground);
      font-size: 15px;
      font-weight: 700;
      box-shadow: var(--neo-raised-1);
      cursor: pointer;
      touch-action: none;
      -webkit-touch-callout: none;
      transition: box-shadow var(--neo-press) var(--neo-ease), transform var(--neo-press) var(--neo-ease);
    }
    .shut { overflow: hidden; isolation: isolate; }
    /* While held, it fills up as far as the closet or drawer has closed. */
    .shut::before { content: ''; position: absolute; inset: 0; z-index: -1; background: color-mix(in srgb, var(--neo-accent) 20%, transparent); transform-origin: left; transform: scaleX(var(--at)); opacity: 0; transition: opacity var(--neo-press), transform 120ms linear; }
    .shut:dir(rtl)::before { transform-origin: right; }
    .shut[aria-pressed=true]::before { opacity: 1; }
    .shut[aria-pressed=true] { transform: scale(.97); box-shadow: var(--neo-sunk-1); color: var(--neo-accent); }
    .shut:disabled { transform: none; border: 1px dashed var(--neo-edge); box-shadow: none; color: var(--neo-muted); cursor: not-allowed; }
    .row { display: flex; align-items: center; gap: 12px; margin-top: 18px; }
    .row b { margin-inline-start: auto; font-weight: 700; text-align: end; }
    neo-slider { margin-top: 14px; }
    @media (forced-colors: active) { .view { forced-color-adjust: none; } }
  `];

  /** What it looks like, and which way it moves. An awning counts as closed when it is rolled in. */
  @property() kind: 'blind' | 'curtain' | 'door' | 'shutter' | 'gate' | 'window' | 'awning' | 'valve' | 'pergola' | 'closet' | 'drawer' = 'blind';

  /** How far it is closed, from 0 to 100. */
  @property({ type: Number }) closed = 0;

  /** The angle of the slats, from 0 to 90. Only a blind has them; leave it out if yours do not turn. */
  @property({ type: Number }) tilt: number | undefined;

  /** A closet or drawer closes now, while the button is held. */
  @property({ type: Boolean, reflect: true }) closing = false;

  @state() private held = false;
  #before = 0;

  /** It moves from the sides, so that a finger can still scroll the page up and down. */
  get #sideways(): boolean { return ['curtain', 'shutter', 'gate', 'window', 'pergola'].includes(this.kind); }

  get #text(): string {
    if (this.kind === 'awning') {
      if (this.closed <= 0) return texts.rolledOut;
      if (this.closed >= 100) return texts.rolledIn;
      return fill(texts.partlyOut, { value: format(this, 100 - this.closed, '%') });
    }
    if (this.closed <= 0) return texts.open;
    if (this.closed >= 100) return texts.closed;
    return fill(texts.partlyClosed, { value: format(this, this.closed, '%') });
  }

  #follow(event: PointerEvent): void {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    const at = {
      blind: y,
      door: y,
      curtain: 1 - Math.abs(x - .5) * 2,
      shutter: 1 - Math.abs(x - .5) * 2,
      gate: x,
      window: (x - .2) / .8, // open, it still covers a fifth
      pergola: x,
      closet: x,
      drawer: x,
      awning: 1 - (y - .1) / .82,
      // The lever points at the finger: along the pipe is open, across is closed.
      valve: Math.atan2(Math.abs(y - .5) * box.height, Math.abs(x - .5) * box.width) / (Math.PI / 2),
    }[this.kind];
    this.#set(at * 100);
  }

  #set(next: number): boolean {
    const value = clamp(Math.round(next), 0, 100);
    if (value === this.closed) return false;
    this.commit('closed', value, 'input');
    return true;
  }

  #down(event: PointerEvent): void {
    if (event.button || this.disabled) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.#before = this.closed;
    this.held = true;
    this.#follow(event);
  }

  #up(): void {
    if (!this.held) return;
    this.held = false;
    if (this.closed !== this.#before) this.commit('closed', this.closed, 'change');
  }

  #cancel(): void {
    if (!this.held) return;
    this.held = false;
    this.#set(this.#before);
  }

  #go(next: number): void {
    if (this.#set(next)) this.commit('closed', this.closed, 'change');
  }

  #key(event: KeyboardEvent): void {
    const by = { ArrowDown: 5, ArrowRight: 5, ArrowUp: -5, ArrowLeft: -5, PageDown: 20, PageUp: -20, Home: -100, End: 100 }[event.key];
    if (!by || this.disabled) return;
    event.preventDefault();
    // The awning opens downwards, and the keys move what you see.
    const other = this.kind === 'awning' && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(event.key);
    this.#go(this.closed + (other ? -by : by));
  }

  #sheet() {
    if (this.kind === 'curtain' || this.kind === 'shutter') return html`<span class="sheet ${this.kind} left"></span><span class="sheet ${this.kind} right"></span>`;
    if (this.kind === 'gate' || this.kind === 'window' || this.kind === 'awning') return html`<span class="sheet ${this.kind}"></span>`;
    if (this.kind === 'pergola') return html`<div class="sheet louvres">${Array.from({ length: 8 }, () => html`<i></i>`)}</div>`;
    if (this.kind === 'door') return html`<div class="sheet door">${[1, 2, 3, 4].map(() => html`<i></i>`)}</div>`;
    return html`<div class="sheet blind">${Array.from({ length: 14 }, () => html`<i></i>`)}</div>`;
  }

  #view() {
    return this.kind === 'valve' ? svg`
      <path class="pipe" d="M-9 80h338v50H-9z"></path>
      <path class="water" d="M-9 86h144v38H-9z"></path>
      <path class="water flow" d="M185 86h144v38H185z"></path>
      <path class="pipe" d="M124 70h72v70h-72z"></path>
      <g class="lever"><path d="M160 96h82a9 9 0 0 1 0 18h-82z" fill="#B5483C"></path><circle class="pipe" cx="160" cy="105" r="17"></circle></g>` : svg`
      <circle cx="160" cy="86" r="32" fill="#FFF3D0"></circle>
      <path d="M0 122L44 78l34 34 39-48 49 59 42-38 44 43 34-35 34 34v62H0z" fill="#7FA9A6"></path>
      <path d="M0 140q42-26 86-8t86 2 78-8 70 6v30H0z" fill="#4C8A72"></path>
      <path d="M0 152h320v58H0z" fill="#6FB0BC"></path>
      <path d="M140 164h40M147 174h26M136 184h48M151 194h18" stroke="#FFF3D0" stroke-width="2.5" stroke-linecap="round" opacity=".75"></path>`;
  }

  #close(on: boolean): void {
    if (on === this.closing || (on && (this.disabled || this.closed >= 100))) return;
    this.commitOnce('closing', on);
  }

  /** A closet or a drawer: small, with a button. */
  #small() {
    const open = this.closed < 100;
    const at = String(clamp(this.closed, 0, 100) / 100);
    const tint = (n: number) => `background: var(--neo-series-${n})`;
    const picture = this.kind === 'closet'
      ? html`<i class="rail"></i>${[[16, 1, 34], [30, 2, 40], [44, 3, 30], [58, 4, 38]].map(([left, n, height]) => html`<i class="cloth" style="left: ${left}px; height: ${height}px; ${tint(n!)}"></i>`)}
        <span class="leaf l move"><b></b></span><span class="leaf r move"><b></b></span>`
      : html`<span class="front one"><b></b></span>
        <span class="front two move"><span class="box move">${[[6, 2], [22, 4], [38, 1]].map(([left, n]) => html`<i style="left: ${left}px; ${tint(n!)}"></i>`)}</span><b></b></span>
        <span class="front three"><b></b></span>`;
    return html`<div class="wrap" style=${styleMap({ '--at': at })}><div class="small">
      <div class="pic ${this.kind}" aria-hidden="true">${picture}</div>
      <div class="say" aria-live="polite"><b>${this.label}</b><span>${this.closing ? texts.closing : this.#text}</span></div>
      ${open
        ? html`<button type="button" class="shut go" aria-pressed=${String(this.closing)} aria-describedby="how" ?disabled=${this.disabled}
            @pointerdown=${(event: PointerEvent) => { if (!event.button) { (event.currentTarget as Element).setPointerCapture(event.pointerId); this.#close(true); } }}
            @pointerup=${() => this.#close(false)} @pointercancel=${() => this.#close(false)} @lostpointercapture=${() => this.#close(false)}
            @keydown=${(event: KeyboardEvent) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); if (!event.repeat) this.#close(true); } }}
            @keyup=${() => this.#close(false)} @blur=${() => this.#close(false)} @contextmenu=${(event: Event) => event.preventDefault()}>${texts.holdToClose}</button>`
        : html`<neo-button class="go" ?disabled=${this.disabled} @click=${() => this.#go(0)}>${texts.open}</neo-button>`}
      ${open ? html`<p class="how" id="how">${texts.stopsWhenLetGo}</p>` : nothing}
    </div></div>`;
  }

  protected override render() {
    if (this.kind === 'closet' || this.kind === 'drawer') return this.#small();
    const valve = this.kind === 'valve';
    const awning = this.kind === 'awning';
    const [open, close] = {
      blind: ['up', 'down'], door: ['up', 'down'], awning: ['down', 'up'], curtain: ['apart', 'together'], shutter: ['apart', 'together'],
      gate: ['left', 'right'], window: ['left', 'right'], valve: ['drop', 'close'], pergola: ['sun', 'together'],
    }[this.kind] as [string, string];
    const button = (label: string, icon: string, to: number) => html`<neo-button icon-only aria-label=${label} ?disabled=${this.disabled} @click=${() => this.#go(to)}><neo-icon name=${icon}></neo-icon></neo-button>`;
    const slat = this.tilt === undefined ? 1 : Math.sin((90 - clamp(this.tilt, 0, 90)) * Math.PI / 180);
    return html`
      <div class="view ${this.held ? 'held' : ''} ${this.#sideways ? 'sideways' : valve ? 'pipes' : ''}" role="slider" tabindex=${this.disabled ? -1 : 0} aria-orientation=${this.#sideways || valve ? 'horizontal' : 'vertical'} aria-label=${this.label || texts.closed} aria-disabled=${this.disabled ? 'true' : nothing}
        aria-valuemin="0" aria-valuemax="100" aria-valuenow=${this.closed} aria-valuetext=${this.#text} style=${styleMap({ '--at': String(clamp(this.closed, 0, 100) / 100), '--slat': String(slat) })}
        @pointerdown=${this.#down} @pointermove=${(event: PointerEvent) => { if (this.held) this.#follow(event); }} @pointerup=${this.#up} @pointercancel=${this.#cancel} @keydown=${this.#key}>
        <svg aria-hidden="true" viewBox="0 0 320 210" preserveAspectRatio="xMidYMid slice">${this.#view()}</svg>
        ${valve ? nothing : html`<slot></slot>${this.#sheet()}`}
      </div>
      <div class="row">${button(awning ? texts.rollOut : texts.openFully, open, 0)}${button(texts.halfway, 'half', 50)}${button(awning ? texts.rollIn : texts.closeFully, close, 100)}<b>${this.#text}</b></div>
      ${this.kind === 'blind' && this.tilt !== undefined ? html`<neo-slider label=${texts.slatAngle} unit="°" max="90" .value=${this.tilt} ?disabled=${this.disabled}
        @input=${(event: Event) => this.commit('tilt', (event.target as NeoSlider).value, 'input', event)}
        @change=${(event: Event) => this.commit('tilt', (event.target as NeoSlider).value, 'change', event)}></neo-slider>` : nothing}`;
  }
}

define('neo-cover', NeoCover);

declare global {
  interface HTMLElementTagNameMap { 'neo-cover': NeoCover }
}
