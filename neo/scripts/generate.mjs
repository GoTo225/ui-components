// Writes the React and Angular wrappers from the description of the web components.
// Nothing in neo/react/src or neo/angular/src is written by hand.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('elements/custom-elements.json', root), 'utf8'));

// What can be bound both ways: the properties, and the events after which they may have changed.
// form: the property is the element's value in a form. detail: the event says which property changed.
const device = (...properties) => ({ properties, events: ['input', 'change'], detail: true });
const MODELS = {
  'neo-switch': { properties: ['checked'], events: ['change'], form: true },
  'neo-checkbox': { properties: ['checked'], events: ['change'], form: true },
  'neo-field': { properties: ['value'], events: ['input'], form: true },
  'neo-textarea': { properties: ['value'], events: ['input'], form: true },
  'neo-password': { properties: ['value'], events: ['input'], form: true },
  'neo-number': { properties: ['value'], events: ['input'], form: true },
  'neo-select': { properties: ['value'], events: ['change'], form: true },
  'neo-radio-group': { properties: ['value'], events: ['change'], form: true },
  'neo-date-picker': { properties: ['value'], events: ['input'], form: true },
  'neo-time-picker': { properties: ['value'], events: ['input'], form: true },
  'neo-color-picker': { properties: ['value'], events: ['input'], form: true },
  'neo-rating': { properties: ['value'], events: ['change'], form: true },
  'neo-combobox': { properties: ['value'], events: ['change'], form: true },
  'neo-multi-select': { properties: ['value'], events: ['change'], form: true },
  'neo-tree-select': { properties: ['value'], events: ['change'], form: true },
  'neo-cascade-select': { properties: ['value'], events: ['change'], form: true },
  'neo-listbox': { properties: ['value'], events: ['change'], form: true },
  'neo-tag-input': { properties: ['value'], events: ['change'], form: true },
  'neo-mask': { properties: ['value'], events: ['input'], form: true },
  'neo-code-input': { properties: ['value'], events: ['input'], form: true },
  'neo-file-drop': { properties: ['files'], events: ['change'], form: true },
  'neo-toggle-button': { properties: ['pressed'], events: ['change'], form: true },
  'neo-range': { properties: ['start', 'end'], events: ['input'] },
  'neo-slider': { properties: ['value'], events: ['input'], form: true },
  'neo-segmented': { properties: ['value'], events: ['change'], form: true },
  'neo-dimmer': { properties: ['value'], events: ['input'], form: true },
  'neo-menu': { properties: ['open'], events: ['neo-open', 'neo-close'] },
  'neo-tiered-menu': { properties: ['open'], events: ['neo-open', 'neo-close'] },
  'neo-nav-bar': { properties: ['value'], events: ['change'] },
  'neo-sidebar': { properties: ['value'], events: ['change'] },
  'neo-bottom-bar': { properties: ['value'], events: ['change'] },
  'neo-steps': { properties: ['value'], events: ['change'] },
  'neo-pagination': { properties: ['page'], events: ['change'] },
  'neo-table': { properties: ['selected'], events: ['change'] },
  'neo-tree': { properties: ['value'], events: ['change'] },
  'neo-order-list': { properties: ['items'], events: ['change'] },
  'neo-pick-list': { properties: ['value'], events: ['change'] },
  'neo-date-range': { properties: ['start', 'end'], events: ['change'] },
  'neo-filter-bar': { properties: ['active'], events: ['change'] },
  'neo-log': { properties: ['following'], events: ['change'] },
  'neo-board': { properties: ['layout'], events: ['change'] },
  'neo-device-tile': { properties: ['on'], events: ['change'] },
  'neo-light': device('on', 'brightness', 'color'),
  'neo-cover': device('closed', 'tilt'),
  'neo-thermostat': device('target', 'mode'),
  'neo-fan': device('speed', 'swing'),
  'neo-lock': device('locked'),
  'neo-alarm': device('mode'),
  'neo-media': device('playing', 'volume', 'muted', 'output'),
  'neo-remote': device('on', 'muted', 'source'),
  'neo-camera': device('paused', 'talking', 'ringing'),
  'neo-floor-plan': device('lit'),
  'neo-rule': device('trigger', 'condition', 'action', 'active'),
  'neo-robot': device('state', 'selected'),
  'neo-cycle': device('state'),
  'neo-charger': device('limit', 'night'),
  'neo-level': device('target'),
  'neo-watering': device('running'),
  'neo-cooker': device('temperature', 'mode', 'timer', 'running'),
  'neo-dispenser': device('amount'),
  'neo-network': device('guests'),
};

const elements = manifest.modules
  .flatMap((module) => module.declarations ?? [])
  .filter((item) => item.kind === 'class' && item.tagName)
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((item) => ({
    name: item.name,
    tag: item.tagName,
    doc: item.description?.trim() ?? '',
    props: (item.members ?? []).filter((m) => m.kind === 'field' && m.attribute && !m.static && (m.privacy ?? 'public') === 'public'),
    events: (item.events ?? []).filter((event) => event.name),
    model: MODELS[item.tagName],
  }));
if (!elements.length) throw new Error('No elements found in custom-elements.json');
for (const [tag, { properties }] of Object.entries(MODELS)) {
  const element = elements.find((one) => one.tag === tag);
  if (!element) throw new Error(`Unknown element ${tag}`);
  for (const name of properties) if (!element.props.some((prop) => prop.name === name)) throw new Error(`${tag} has no property ${name}`);
}

const NOTE = '// Written by neo/scripts/generate.mjs. Change @stuff-by-toby/neo-elements instead.\n';
const camel = (text) => text.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
const upper = (text) => text[0].toUpperCase() + text.slice(1);
const detail = (event) => /^CustomEvent<(.+)>$/.exec(event.type?.text ?? '')?.[1];
const details = [...new Set(elements.flatMap((e) => e.events.map(detail)).filter((type) => type && type !== 'void'))];

// What an app needs besides the components, so that it can stay with one import.
const SHARED = `export { addIcons, iconNames, setTexts } from '@stuff-by-toby/neo-elements';
export type { NeoAlert, NeoColumn, NeoCommand, NeoDatePreset, NeoFilter, NeoLightColor, NeoListItem, NeoLogEntry, NeoMenuEntry, NeoNavItem, NeoOption, NeoPlace, NeoPoint, NeoRemoteKey, NeoRoom, NeoRow, NeoSeries, NeoShare, NeoSpan, NeoTexts, NeoThermostatMode, NeoTimelineItem, NeoTreeNode, NeoUptimeState, NeoZone } from '@stuff-by-toby/neo-elements';`;

function write(target, files) {
  const dir = new URL(`${target}/src/`, root);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(new URL(name, dir), text);
}

// ---------- React
const reactName = (event) => 'on' + upper(camel(event.name.replace(/^neo-/, '')));
write('react', {
  'index.ts': `'use client';
${NOTE}import * as React from 'react';
import { createComponent, type EventName } from '@lit/react';
import { ${elements.map((e) => `${e.name} as ${e.name}Element`).join(', ')}${details.map((d) => `, type ${d}`).join('')} } from '@stuff-by-toby/neo-elements';

export type { ${[...elements.map((e) => `${e.name}Element`), ...details].join(', ')} };
${SHARED}

/** An event whose target is known. */
type From<Target, Kind = Event> = Kind & { readonly target: Target };
${elements.map((e) => `
/** ${e.doc} */
export const ${e.name} = createComponent({
  react: React,
  tagName: '${e.tag}',
  elementClass: ${e.name}Element,
  events: {${e.events.map((event) => `\n    ${reactName(event)}: '${event.name}' as EventName<From<${e.name}Element, ${event.type?.text ?? 'Event'}>>,`).join('')}${e.events.length ? '\n  ' : ''}},
});
`).join('')}`,
});

// ---------- Angular
// Lets a template write min="0" and disabled, where the component wants a number and a boolean.
const TRANSFORMS = { boolean: 'booleanAttribute', number: 'numberAttribute', 'number | undefined': 'optionalNumber', 'boolean | undefined': 'optionalBoolean' };
const transform = (prop) => TRANSFORMS[prop.type?.text];
const checked = (element) => element.model?.form && element.props.some((prop) => prop.name === 'required');
// What can make a value wrong, so that Angular has to look again.
const RULES = ['required', 'min', 'max', 'step', 'minlength', 'maxlength', 'pattern', 'type', 'mask', 'length'];
const typeOf = (element, prop) => `${element.name}Element['${prop.name}']`;

function input(element, prop) {
  return `
  /** ${(prop.description ?? '').trim()} */
  @Input(${transform(prop) ? `{ transform: ${transform(prop)} }` : ''})
  get ${prop.name}(): ${typeOf(element, prop)} { return this.element.${prop.name}; }
  set ${prop.name}(value: ${typeOf(element, prop)}) { this.element.${prop.name} = value;${checked(element) && RULES.includes(prop.name) ? ' this.revalidate();' : ''} }
`;
}

// 'input' and 'change' already reach the app as ordinary DOM events.
function output(event) {
  if (!event.name.startsWith('neo-')) return '';
  const name = camel(event.name);
  return `
  /** ${(event.description ?? '').trim()} */
  @Output() readonly ${name} = new EventEmitter<${event.type?.text ?? 'Event'}>();
  @HostListener('${event.name}', ['$event']) protected on${upper(name)}(event: ${event.type?.text ?? 'Event'}): void { this.${name}.emit(event); }
`;
}

function model(element) {
  const m = element.model;
  if (!m) return '';
  const type = (name) => typeOf(element, { name });
  const first = m.properties[0];
  const kind = element.props.find((prop) => prop.name === first).type?.text;
  const read = { boolean: '!!value', number: 'Number(value ?? 0)', 'number | undefined': 'optionalNumber(value)', string: "String(value ?? '')", 'string[]': '(value as string[] | null) ?? []', 'File[]': '(value as File[] | null) ?? []' }[kind];
  if (m.form && !read) throw new Error(`${element.tag}: no form value for ${kind}`);
  const emit = m.detail
    ? `    if (event.target !== this.element) return;
    switch ((event as CustomEvent<NeoChangeDetail>).detail?.property) {
${m.properties.map((name) => `      case '${name}': this.${name}Change.emit(this.element.${name}); break;`).join('\n')}
    }`
    : `    if (event.target !== this.element) return;
${m.properties.map((name) => `    this.${name}Change.emit(this.element.${name});`).join('\n')}${m.form ? `
    this.changed(this.element.${first});` : ''}`;
  // A device reports every change twice, as input and change. Two-way binding needs the first only.
  const events = m.detail ? ['input'] : m.events;
  return `${m.properties.map((name) => `
  /** Makes [(${name})] work. */
  @Output() readonly ${name}Change = new EventEmitter<${type(name)}>();
`).join('')}
${events.map((event) => `  @HostListener('${event}', ['$event']) `).join('\n')}protected onModel(event: Event): void {
${emit}
  }
${m.form ? `
  private changed: (value: ${type(first)}) => void = () => {};
  private touched: () => void = () => {};
  @HostListener('focusout') protected onBlur(): void { this.touched(); }
  writeValue(value: unknown): void { this.element.${first} = ${read}; }
  registerOnChange(fn: (value: ${type(first)}) => void): void { this.changed = fn; }
  registerOnTouched(fn: () => void): void { this.touched = fn; }
  setDisabledState(disabled: boolean): void { this.element.disabled = disabled; }
` : ''}${checked(element) ? `
  // Angular switches the browser's own form checks off, so "required" is checked here, as for a checkbox.
  private revalidate: () => void = () => {};
  validate(control: AbstractControl): ValidationErrors | null {
    ${kind === 'boolean' ? 'return this.element.required && control.value !== true ? { required: true } : null;' : 'return problems(control, this.element);'}
  }
  registerOnValidatorChange(fn: () => void): void { this.revalidate = fn; }
` : ''}`;
}

write('angular', {
  'index.ts': `${NOTE}import { ChangeDetectionStrategy, Component, ElementRef, EventEmitter, HostListener, Input, Output, booleanAttribute, forwardRef, inject, numberAttribute } from '@angular/core';
import { NG_VALIDATORS, NG_VALUE_ACCESSOR, type AbstractControl, type ControlValueAccessor, type ValidationErrors, type Validator } from '@angular/forms';
import { ${elements.map((e) => `${e.name} as ${e.name}Element`).join(', ')}${details.map((d) => `, type ${d}`).join('')} } from '@stuff-by-toby/neo-elements';

export type { ${[...elements.map((e) => `${e.name}Element`), ...details].join(', ')} };
${SHARED}

/** @internal */
export function optionalNumber(value: unknown): number | undefined { return value == null ? undefined : numberAttribute(value); }
/** @internal */
export function optionalBoolean(value: unknown): boolean | undefined { return value == null ? undefined : booleanAttribute(value); }

/** The rules the browser checks, under the names Angular uses for its own. */
function problems(control: AbstractControl, element: { readonly validity: ValidityState; readonly validationMessage: string }): ValidationErrors | null {
  const { validity } = element;
  if (control.disabled || validity.valid) return null;
  const names = { valueMissing: 'required', typeMismatch: 'type', patternMismatch: 'pattern', tooShort: 'minlength', tooLong: 'maxlength', rangeUnderflow: 'min', rangeOverflow: 'max', stepMismatch: 'step', badInput: 'number', customError: 'custom' } as const;
  return Object.fromEntries(Object.entries(names).filter(([flag]) => validity[flag as keyof typeof names]).map(([, name]) => [name, name === 'required' || { message: element.validationMessage }]));
}

// Keeps bundlers from dropping the import that registers the elements.
const registered = [${elements.map((e) => `${e.name}Element`).join(', ')}];
${elements.map((e) => `
/** ${e.doc} */
@Component({
  selector: '${e.tag}',
  template: '<ng-content></ng-content>',
  changeDetection: ChangeDetectionStrategy.OnPush,${e.model?.form ? `
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ${e.name}), multi: true },
${checked(e) ? `    { provide: NG_VALIDATORS, useExisting: forwardRef(() => ${e.name}), multi: true },\n` : ''}  ],` : ''}
})
export class ${e.name}${e.model?.form ? ` implements ControlValueAccessor${checked(e) ? ', Validator' : ''}` : ''} {
  /** The web component itself. */
  readonly element = inject<ElementRef<${e.name}Element>>(ElementRef).nativeElement;
  protected readonly registered = registered;
${e.props.map((prop) => input(e, prop)).join('')}${e.events.map(output).join('')}${model(e)}}
`).join('')}
/** All neo components, for the imports of a component. */
export const NEO = [${elements.map((e) => e.name).join(', ')}] as const;
`,
});

console.log(`Wrappers written for ${elements.map((e) => e.tag).join(', ')}`);
