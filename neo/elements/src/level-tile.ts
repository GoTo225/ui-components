import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { optionOf, type NeoOption } from './list.js';
import './segmented.js';
import { base, card } from './styles.js';
import { texts } from './texts.js';

/**
 * A device that runs at one of a few levels, such as an air freshener or a pump: a tile with its levels below.
 * The first level is usually off. For a device that is only on or off, there is neo-device-tile.
 *
 * @element neo-level-tile
 * @fires {CustomEvent<NeoChangeDetail>} input - The user chose a level
 * @fires {CustomEvent<NeoChangeDetail>} change - The user chose a level
 */
export class NeoLevelTile extends NeoDevice {
  static override styles = [base, card, css`
    :host { padding: 18px 20px; border-radius: 24px; }
    .head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 12px; margin-bottom: 12px; }
    .head span { font-weight: 600; overflow-wrap: anywhere; }
    .head b { font-weight: 800; }
    p { margin: 10px 0 0; color: var(--neo-muted); font-size: 15px; }
  `];

  /** The chosen level, one of levels. */
  @property() level = '';

  /** Its levels, from low to high: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) levels: NeoOption[] = [];

  /** A line below, for example how long the refill lasts. */
  @property() note = '';

  protected override render() {
    const pick = (event: Event) => this.take('level', event);
    const chosen = this.levels.map(optionOf).find((one) => one.value === this.level);
    return html`
      <div class="head"><span>${this.label}</span><b aria-hidden="true">${chosen?.label ?? texts.off}</b></div>
      <neo-segmented label=${this.label} .options=${this.levels} .value=${this.level} ?disabled=${this.disabled} @input=${pick} @change=${pick}></neo-segmented>
      ${this.note ? html`<p>${this.note}</p>` : nothing}`;
  }
}

define('neo-level-tile', NeoLevelTile);

declare global {
  interface HTMLElementTagNameMap { 'neo-level-tile': NeoLevelTile }
}
