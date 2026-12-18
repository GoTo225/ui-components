import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setLabel, setRole } from './aria.js';
import { define } from './define.js';
import type { NeoShare } from './donut.js';
import { format } from './format.js';
import { base } from './styles.js';

interface Tile { part: NeoShare; x: number; y: number; width: number; height: number }

/** Fills a box with one tile for each part, as close to squares as they get. The parts come largest first. */
export function tiles(parts: NeoShare[], width: number, height: number): Tile[] {
  const result: Tile[] = [];
  const scale = width * height / parts.reduce((sum, part) => sum + part.value, 0);
  let rest = parts;
  let [x, y, w, h] = [0, 0, width, height];
  while (rest.length) {
    const side = Math.min(w, h);
    // How far from square the worst tile is, if the first n parts share one strip along the shorter side.
    const worst = (n: number) => {
      const areas = rest.slice(0, n).map((part) => part.value * scale);
      const thick = areas.reduce((a, b) => a + b, 0) / side;
      return Math.max(...areas.map((area) => Math.max(thick * thick / area, area / (thick * thick))));
    };
    let n = 1;
    while (n < rest.length && worst(n + 1) <= worst(n)) n++;
    const strip = rest.slice(0, n);
    const thick = strip.reduce((sum, part) => sum + part.value * scale, 0) / side;
    let along = 0;
    for (const part of strip) {
      const length = part.value * scale / thick;
      result.push(w >= h ? { part, x, y: y + along, width: thick, height: length } : { part, x: x + along, y, width: length, height: thick });
      along += length;
    }
    if (w >= h) { x += thick; w -= thick; } else { y += thick; h -= thick; }
    rest = rest.slice(n);
  }
  return result;
}

/**
 * Shows what takes the most, as tiles of matching size. Set its height with --neo-chart-height.
 *
 * @element neo-treemap
 */
export class NeoTreemap extends LitElement {
  static override styles = [base, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 15px; line-height: 1.4; }
    .map { position: relative; height: var(--neo-chart-height, 350px); margin: -6px; }
    .tile { position: absolute; padding: 6px; }
    .in { container-type: size; height: 100%; overflow: hidden; border-radius: 16px; box-shadow: var(--neo-raised-1); }
    .text { display: block; padding: 10px 12px; overflow-wrap: anywhere; }
    b { display: block; font-size: 16px; font-weight: 700; }
    .key { display: inline-block; width: 12px; height: 12px; margin-inline-end: 8px; border-radius: 4px; background: var(--c); }
    .text span:last-child { color: var(--neo-muted); }
    @container (height < 62px) { .text { padding: 4px 10px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; } b { display: inline; font-size: 15px; } }
    @container (width < 110px) { .text { padding: 10px 7px; font-size: 13px; } .text b, .text span:last-child { display: block; overflow: hidden; font-size: 13px; text-overflow: ellipsis; white-space: nowrap; } }
    /* Half a number would be wrong, so only the name stays. */
    @container (width < 66px) { .text span:last-child { opacity: 0; } }
    /* Too small for words. They are still read out, and shown on hover. */
    @container (height < 28px) or (width < 40px) { .text { opacity: 0; } }
    @media (forced-colors: active) { .in { border: 1px solid CanvasText; } }
  `];

  /** What is split up. Read out, not shown. */
  @property() label = '';

  /** The parts: a list of { name, value }. As an attribute it is JSON. */
  @property({ type: Array }) parts: NeoShare[] = [];

  /** Goes behind each value, for example "kWh". */
  @property() unit = '';

  /** How many decimals to show. Without it, up to two. */
  @property({ type: Number }) digits: number | undefined;

  @state() private size: [width: number, height: number] = [0, 0];

  // In the next frame: changing the layout while the browser measures it makes it complain.
  #resize = new ResizeObserver(() => requestAnimationFrame(() => {
    const map = this.renderRoot.querySelector('.map');
    if (map && (map.clientWidth !== this.size[0] || map.clientHeight !== this.size[1])) this.size = [map.clientWidth, map.clientHeight];
  }));

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'list');
    this.#resize.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resize.disconnect();
  }

  protected override updated(): void { setLabel(this, this.label); }

  protected override render() {
    const [width, height] = this.size;
    const parts = this.parts.filter((part) => part.value > 0).sort((a, b) => b.value - a.value);
    return html`<div class="map" role="presentation">${width && height ? tiles(parts, width, height).map((tile) => {
      const value = format(this, tile.part.value, this.unit, this.digits);
      return html`<div class="tile" role="listitem" title=${`${tile.part.name}, ${value}`} style=${styleMap({ left: `${tile.x / width * 100}%`, top: `${tile.y / height * 100}%`, width: `${tile.width / width * 100}%`, height: `${tile.height / height * 100}%` })}>
        <div class="in"><span class="text"><b>${tile.part.color ? html`<span class="key" style=${styleMap({ '--c': tile.part.color })}></span>` : nothing}${tile.part.name}</b> <span>${value}</span></span></div></div>`;
    }) : nothing}</div>`;
  }
}

define('neo-treemap', NeoTreemap);

declare global {
  interface HTMLElementTagNameMap { 'neo-treemap': NeoTreemap }
}
