import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { define } from './define.js';
import { flip, rectsOf } from './flip.js';
import './icon.js';
import { optionOf, type NeoOption, type Option } from './list.js';
import { base, hiddenText, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * Chooses some out of many by sending them across, such as which devices are on the home screen.
 * A press on an entry sends it to the other side. The chosen ones keep the order they came in.
 * Where it is narrow, as on a phone, the two lists stand one above the other.
 *
 * @element neo-pick-list
 * @fires {Event} change - The user sent entries across
 */
export class NeoPickList extends LitElement {
  static override styles = [base, innerFocus, hiddenText, css`
    :host { display: block; min-width: 0; container-type: inline-size; color: var(--neo-ink); font-size: 16px; line-height: 1.3; }
    .wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @container (max-width: 520px) { .wrap { grid-template-columns: 1fr; } }
    .side { display: flex; flex-direction: column; gap: 10px; min-width: 0; padding: 12px 14px 14px; border-radius: 24px; box-shadow: var(--neo-sunk-1); }
    .head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 36px; padding-inline-start: 4px; }
    .title { margin: 0; color: var(--neo-muted); font-size: 15px; font-weight: 700; }
    .all { min-height: 36px; padding: 0 12px; border: 0; border-radius: 12px; background: none; color: var(--neo-muted); font-size: 14px; font-weight: 700; cursor: pointer; transition: box-shadow var(--neo-move) var(--neo-ease); }
    @media (hover: hover) { .all:hover:not(:disabled) { box-shadow: var(--neo-raised-1); color: var(--neo-ink); } }
    .all:active:not(:disabled) { box-shadow: var(--neo-sunk-1); }
    .all:disabled { opacity: .5; cursor: not-allowed; }
    ul { display: flex; flex-direction: column; gap: 10px; min-height: 48px; max-height: var(--neo-pick-list-height, none); margin: 0; padding: 4px; list-style: none; overflow: auto; overscroll-behavior: contain; }
    .entry {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      min-height: 48px;
      padding: 0 16px;
      border: 0;
      border-radius: 16px;
      background: var(--neo-ground);
      box-shadow: var(--neo-raised-1);
      font-weight: 700;
      text-align: start;
      cursor: pointer;
      transition: box-shadow var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease);
    }
    @media (hover: hover) { .entry:hover:not(:disabled) { box-shadow: var(--neo-raised-2); } }
    .entry:active:not(:disabled) { box-shadow: var(--neo-sunk-1); transform: scale(.98); transition-duration: var(--neo-press); }
    .entry:disabled { box-shadow: none; border: 1px dashed var(--neo-edge); color: var(--neo-muted); cursor: not-allowed; }
    .entry span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .entry neo-icon { color: var(--neo-muted); }
    .entry neo-icon:dir(rtl) { transform: scaleX(-1); }
    .none { display: grid; place-items: center; min-height: 48px; color: var(--neo-muted); font-size: 15px; }
    @container (max-width: 520px) { .entry .across { transform: rotate(90deg); } }
    @media (forced-colors: active) { .side, .entry { border: 1px solid CanvasText; } }
  `];

  /** Everything that can be chosen: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) options: NeoOption[] = [];

  /** The values of the chosen ones, in their order. */
  @property({ type: Array }) value: string[] = [];

  /** Heading of the list to choose from. */
  @property({ attribute: 'source-label' }) sourceLabel = '';

  /** Heading of the chosen ones. */
  @property({ attribute: 'target-label' }) targetLabel = '';

  /** Name for screen readers. */
  @property() label = '';

  /** What was said last, for screen readers. */
  @state() private said = '';

  get #entries(): HTMLElement[] { return [...this.renderRoot.querySelectorAll<HTMLElement>('.entry')]; }

  #send(values: string[], add: boolean, keys?: { list: 'from' | 'to'; at: number }): void {
    const before = rectsOf(this.#entries);
    this.value = add ? [...this.value, ...values.filter((one) => !this.value.includes(one))] : this.value.filter((one) => !values.includes(one));
    const all = this.options.map(optionOf);
    const list = this.targetLabel || texts.picked;
    this.said = values.length === 1 ? fill(add ? texts.addedTo : texts.removedFrom, { label: all.find((one) => one.value === values[0])?.label ?? '', list }) : '';
    this.dispatchEvent(new Event('change', { bubbles: true }));
    void this.updateComplete.then(() => {
      flip(before, this.#entries);
      if (!keys) return;
      // The keys stay where they were, on the next entry; on the moved one if none is left.
      const left = [...this.renderRoot.querySelectorAll<HTMLElement>(`.${keys.list} .entry:not(:disabled)`)];
      const next = left[Math.min(keys.at, left.length - 1)] ?? this.renderRoot.querySelector<HTMLElement>(`.entry[data-value="${CSS.escape(values[0]!)}"]`);
      next?.focus();
    });
  }

  #key(event: KeyboardEvent): void {
    const entries = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('.entry:not(:disabled)')];
    const at = entries.indexOf(event.target as HTMLElement);
    const to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: entries.length - 1 }[event.key];
    if (at < 0 || to === undefined) return;
    event.preventDefault();
    entries[Math.max(0, Math.min(entries.length - 1, to))]?.focus();
  }

  #side(kind: 'from' | 'to', entries: Option[], title: string, target: string) {
    const add = kind === 'from';
    const free = entries.filter((one) => !one.disabled);
    return html`<section class="side ${kind}" aria-label=${title}>
      <div class="head"><div class="title" aria-hidden="true">${title}</div>
        <button type="button" class="all" ?disabled=${!free.length} @click=${() => this.#send(free.map((one) => one.value), add)}>${add ? texts.addAll : texts.removeAll}</button></div>
      <ul @keydown=${this.#key}>${entries.length ? repeat(entries, (one) => one.value, (one, i) => html`<li><button type="button" class="entry" data-value=${one.value} ?disabled=${one.disabled}
          tabindex=${i === entries.findIndex((first) => !first.disabled) ? 0 : -1} aria-label=${fill(add ? texts.addTo : texts.removeFrom, { label: one.label, list: target })}
          @click=${() => this.#send([one.value], add, { list: kind, at: free.indexOf(one) })}>
          <span>${one.label}</span><neo-icon class="across" name=${add ? 'right' : 'left'}></neo-icon></button></li>`)
        : html`<li class="none">${texts.empty}</li>`}</ul>
    </section>`;
  }

  protected override render() {
    const all = this.options.map(optionOf);
    const from = all.filter((one) => !this.value.includes(one.value));
    const to = this.value.map((value) => all.find((one) => one.value === value)).filter((one): one is Option => !!one);
    const source = this.sourceLabel || texts.available, target = this.targetLabel || texts.picked;
    return html`<div class="wrap" role="group" aria-label=${this.label || nothing}>
      ${this.#side('from', from, source, target)}
      ${this.#side('to', to, target, target)}
    </div>
    <p class="sr" role="status">${this.said}</p>`;
  }
}

define('neo-pick-list', NeoPickList);

declare global {
  interface HTMLElementTagNameMap { 'neo-pick-list': NeoPickList }
}
