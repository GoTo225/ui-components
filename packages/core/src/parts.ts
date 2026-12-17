import { css, html, nothing, type TemplateResult } from 'lit';
import './button.js';
import './icon.js';
import './menu-item.js';
import './menu.js';
import type { NeoSelectDetail } from './menu.js';
import { optionOf, type NeoOption } from './segmented.js';

/** Pieces that several devices share. Each comes with its styles. */

export const stepperStyles = css`
  .stepper { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .stepper b { min-width: 0; font-size: 34px; font-weight: 800; letter-spacing: -.03em; line-height: 1.2; font-variant-numeric: tabular-nums; }
`;

/** A number between a minus and a plus. */
export function stepper(o: { text: string; less: string; more: string; first: boolean; last: boolean; disabled: boolean; go: (by: 1 | -1) => void }): TemplateResult {
  return html`<div class="stepper">
    <neo-button icon-only aria-label=${o.less} ?disabled=${o.disabled || o.first} @click=${() => o.go(-1)}><neo-icon name="minus"></neo-icon></neo-button>
    <b aria-live="polite">${o.text}</b>
    <neo-button icon-only aria-label=${o.more} ?disabled=${o.disabled || o.last} @click=${() => o.go(1)}><neo-icon name="plus"></neo-icon></neo-button>
  </div>`;
}

export const chooserStyles = css`
  .chooser { display: block; }
  .chooser neo-button { display: flex; }
  .chosen { flex: 1; min-width: 0; overflow: hidden; text-align: start; text-overflow: ellipsis; white-space: nowrap; }
`;

/** A button that shows the choice and opens the others on glass. */
export function chooser(o: { label: string; options: NeoOption[]; value: string; disabled: boolean; icon?: string; pick: (value: string) => void }): TemplateResult {
  const options = o.options.map(optionOf);
  const chosen = options.find((one) => one.value === o.value);
  const stop = (event: Event) => event.stopPropagation();
  const pick = (event: CustomEvent<NeoSelectDetail>) => {
    event.stopPropagation();
    if (event.detail.value !== o.value) o.pick(event.detail.value);
  };
  return html`<neo-menu class="chooser" @neo-select=${pick} @neo-open=${stop} @neo-close=${stop}>
    <neo-button slot="trigger" aria-label=${[o.label, chosen?.label].filter(Boolean).join(' ')} ?disabled=${o.disabled}>${o.icon ? html`<neo-icon name=${o.icon}></neo-icon>` : nothing}<span class="chosen">${chosen?.label ?? o.label}</span><neo-icon name="down"></neo-icon></neo-button>
    ${options.map((one) => html`<neo-menu-item value=${one.value} ?disabled=${one.disabled}><neo-icon slot="icon" name=${one.value === o.value ? 'check' : o.icon ?? ''}></neo-icon>${one.label}</neo-menu-item>`)}
  </neo-menu>`;
}

/** The big words of a device, with a quieter line below. */
export const sayStyles = css`
  .say { min-width: 0; overflow-wrap: anywhere; }
  .say b { display: block; font-size: 22px; font-weight: 800; letter-spacing: -.02em; line-height: 1.3; }
  .say span { color: var(--neo-muted); }
`;
