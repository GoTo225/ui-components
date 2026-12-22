import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import './icon.js';
import { base, hiddenText } from './styles.js';
import { texts } from './texts.js';

/** One event on a timeline. */
export interface NeoTimelineItem {
  label: string;
  /** A second, quieter line. */
  note?: string;
  /** When, as it is shown, such as "06:30". */
  time?: string;
  /** When, for machines, such as "2026-12-22T06:30". */
  datetime?: string;
  /** An icon in the dot. */
  icon?: string;
  /** Done (the default), happening now, still to come, or a problem. */
  state?: 'done' | 'now' | 'ahead' | 'danger';
}

/**
 * What happened and what is to come, in order, such as a day of the heating.
 * Done events have a filled dot, the ones to come a hollow one.
 *
 * @element neo-timeline
 */
export class NeoTimeline extends LitElement {
  static override styles = [base, hiddenText, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; line-height: 1.4; }
    ol { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }
    li { position: relative; display: flex; gap: 18px; padding-bottom: 22px; }
    li:last-child { padding-bottom: 0; }
    /* The line down to the next dot. */
    li:not(:last-child)::before { content: ''; position: absolute; top: calc(var(--dot) + 4px); bottom: 4px; inset-inline-start: calc(var(--dot) / 2 - 1px); width: 2px; border-radius: 1px; background: var(--neo-edge); }
    li.done:has(+ li:is(.done, .now, .danger))::before { background: var(--neo-accent); }
    ol { --dot: 24px; }
    ol.icons { --dot: 36px; }
    .dot { display: grid; flex: none; place-items: center; width: var(--dot); height: var(--dot); border: 2px solid var(--neo-accent); border-radius: 50%; background: var(--neo-accent); color: var(--neo-on-accent); }
    .dot neo-icon { width: 18px; height: 18px; }
    .now .dot { box-shadow: 0 0 0 5px color-mix(in srgb, var(--neo-accent) 24%, transparent); }
    .ahead .dot { border-color: var(--neo-edge); background: var(--neo-ground); color: var(--neo-muted); }
    .danger .dot { border-color: var(--neo-danger); background: var(--neo-danger); }
    .icons .words { padding-top: 6px; }
    .words { flex: 1; min-width: 0; }
    .label { display: block; font-weight: 700; overflow-wrap: anywhere; }
    .ahead .label { color: var(--neo-muted); }
    .note { display: block; color: var(--neo-muted); font-size: 15px; }
    time, .time { flex: none; font-weight: 600; font-variant-numeric: tabular-nums; }
    .icons time, .icons .time { padding-top: 6px; }
    @media (prefers-reduced-motion: no-preference) {
      .now .dot { animation: beat 2s var(--neo-ease) infinite; }
      @keyframes beat { 50% { box-shadow: 0 0 0 9px color-mix(in srgb, var(--neo-accent) 10%, transparent); } }
    }
    @media (forced-colors: active) { .dot { forced-color-adjust: none; border-color: CanvasText; background: CanvasText; color: Canvas; } .ahead .dot { background: Canvas; } li::before { background: CanvasText; } }
  `];

  /** The events, in order. As an attribute it is JSON. */
  @property({ type: Array }) items: NeoTimelineItem[] = [];

  /** Name for screen readers. */
  @property() label = '';

  protected override render() {
    const icons = this.items.some((item) => item.icon);
    const said = { now: texts.happening, ahead: texts.coming, danger: texts.problem, done: '' };
    return html`<ol class=${icons ? 'icons' : ''} aria-label=${this.label || nothing}>${this.items.map((item) => {
      const state = item.state ?? 'done';
      return html`<li class=${state} aria-current=${state === 'now' ? 'true' : nothing}>
        <span class="dot" aria-hidden="true">${item.icon ? html`<neo-icon name=${item.icon}></neo-icon>` : nothing}</span>
        <span class="words"><span class="label">${item.label}</span>${item.note ? html`<span class="note">${item.note}</span>` : nothing}${said[state] ? html`<span class="sr">, ${said[state]}</span>` : nothing}</span>
        ${item.time ? item.datetime ? html`<time datetime=${item.datetime}>${item.time}</time>` : html`<span class="time">${item.time}</span>` : nothing}
      </li>`;
    })}</ol>`;
  }
}

define('neo-timeline', NeoTimeline);

declare global {
  interface HTMLElementTagNameMap { 'neo-timeline': NeoTimeline }
}
