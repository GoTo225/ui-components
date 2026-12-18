import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import type { NeoLightColor } from './light.js';
import { NeoPicker, pickerStyles } from './picker.js';
import './slider.js';
import type { NeoSlider } from './slider.js';
import { base } from './styles.js';
import { texts } from './texts.js';

type Hsl = [hue: number, strength: number, lightness: number];

const isColor = (text: string): boolean => /^#[\da-f]{6}$/i.test(text);

function toHex([hue, strength, lightness]: Hsl): string {
  const l = lightness / 100;
  const a = (strength / 100) * Math.min(l, 1 - l);
  const part = (n: number) => {
    const k = (n + hue / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
  };
  return `#${part(0)}${part(8)}${part(4)}`.toUpperCase();
}

function toHsl(color: string): Hsl {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, Math.round(l * 100)];
  const hue = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(hue * 60) % 360, Math.round((d / (1 - Math.abs(2 * l - 1))) * 100), Math.round(l * 100)];
}

const COLORS: NeoLightColor[] = [
  { name: 'Amber', color: '#DDA33C' },
  { name: 'Green', color: '#3CDD72' },
  { name: 'Blue', color: '#3C8CDD' },
  { name: 'Violet', color: '#A03CDD' },
  { name: 'Rose', color: '#DD3C72' },
];

/**
 * A colour, as #RRGGBB. Typed, taken from a few saved ones, or mixed.
 *
 * @element neo-color-picker
 * @fires {Event} input - The colour changes, also while dragging
 * @fires {Event} change - The user is done
 */
export class NeoColorPicker extends NeoPicker {
  static override styles = [base, ...pickerStyles, css`
    .ground { max-width: 374px; }
    .mix { display: flex; flex-direction: column; gap: 14px; }
    .now { display: flex; align-items: center; gap: 18px; font-weight: 700; font-variant-numeric: tabular-nums; }
    .now i { flex: none; width: 72px; height: 72px; border: 1px solid var(--neo-edge); border-radius: 50%; box-shadow: var(--neo-raised-2); }
    neo-slider { --neo-slider-fill: 0; }
    .saved { display: flex; flex-wrap: wrap; gap: 12px; }
    .saved button { width: 44px; height: 44px; padding: 0; border: 1px solid var(--neo-edge); border-radius: 14px; box-shadow: var(--neo-raised-1); cursor: pointer; }
    .saved button[aria-pressed=true] { border: 3px solid var(--neo-ink); box-shadow: none; }
    .saved button:disabled { opacity: .5; cursor: not-allowed; }
    .dot { flex: none; align-self: center; width: 28px; height: 28px; margin-inline-start: 12px; border: 1px solid var(--neo-edge); border-radius: 9px; box-sizing: border-box; }
    .dot ~ .control #control { padding-inline-start: 12px; }
    .dot ~ .control .label { inset-inline-start: 7px; }
    @media (forced-colors: active) { .now i, .dot, .saved button { forced-color-adjust: none; } }
  `];

  #mix: Hsl = [38, 70, 55];

  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'text', maxLength: 7, pattern: '#[0-9A-Fa-f]{6}', placeholder: '#RRGGBB', autocomplete: 'off', spellcheck: false });
  protected readonly icon = 'palette';
  protected readonly first = 'neo-slider';
  protected get opens(): string { return texts.chooseColour; }

  /** The colours for one tap: a list of { name, color }. An empty list hides them. As an attribute it is JSON. */
  @property({ type: Array }) colors: NeoLightColor[] = COLORS;

  protected override willUpdate(changed: PropertyValues<this>): void {
    // Grey has no hue. So the sliders only follow when the colour came from somewhere else.
    if (changed.has('value') && isColor(this.value) && this.value.toUpperCase() !== toHex(this.#mix)) this.#mix = toHsl(this.value);
  }

  #slide(event: Event, part: 0 | 1 | 2): void {
    event.stopPropagation();
    this.#mix[part] = (event.target as NeoSlider).value;
    this.choose(toHex(this.#mix), 'input');
    if (event.type === 'change') this.tell('change');
    this.requestUpdate();
  }

  protected override front() {
    return html`<span class="dot" style=${styleMap({ background: isColor(this.value) ? this.value : 'none' })}></span>`;
  }

  protected surface() {
    const [hue, strength, lightness] = this.#mix;
    const to = getComputedStyle(this).direction === 'rtl' ? 'to left' : 'to right';
    const slider = (part: 0 | 1 | 2, label: string, max: number, unit: string, stops: string[]) => html`<neo-slider label=${label} .max=${max} unit=${unit} .value=${this.#mix[part]} ?disabled=${this.inactive}
      style=${styleMap({ '--neo-slider-track': `linear-gradient(${to}, ${stops.join(', ')})` })} @input=${(event: Event) => this.#slide(event, part)} @change=${(event: Event) => this.#slide(event, part)}></neo-slider>`;
    return html`<div class="mix">
      <div class="now"><i style=${styleMap({ background: isColor(this.value) ? this.value : 'none' })}></i>${isColor(this.value) ? this.value.toUpperCase() : texts.noValue}</div>
      ${slider(0, texts.hue, 359, '°', [0, 60, 120, 180, 240, 300, 360].map((one) => `hsl(${one} 70% 55%)`))}
      ${slider(1, texts.strengthOf, 100, '%', [`hsl(${hue} 0% ${lightness}%)`, `hsl(${hue} 100% ${lightness}%)`])}
      ${slider(2, texts.lightness, 100, '%', ['#000', `hsl(${hue} ${strength}% 50%)`, '#FFF'])}
      ${this.colors.length ? html`<div class="saved" role="group" aria-label=${texts.savedColours}>${this.colors.map((one) => html`<button type="button" aria-label=${one.name} aria-pressed=${one.color.toUpperCase() === this.value.toUpperCase()} ?disabled=${this.inactive}
        style=${styleMap({ background: one.color })} @click=${() => this.choose(one.color, 'input', 'change')}></button>`)}</div>` : nothing}
    </div>`;
  }
}

define('neo-color-picker', NeoColorPicker);

declare global {
  interface HTMLElementTagNameMap { 'neo-color-picker': NeoColorPicker }
}
