/** The language around an element, also across shadow roots. */
export function localeOf(element: Element): string | undefined {
  let at: Element | null = element;
  while (at) {
    const found: Element | null = at.closest('[lang]');
    const lang = found?.getAttribute('lang');
    if (lang) return lang;
    const root = at.getRootNode();
    at = root instanceof ShadowRoot ? root.host : null;
  }
  return undefined;
}

const cache = new Map<string, Intl.NumberFormat>();
function formatter(locale: string | undefined, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}|${options.style}|${options.minimumFractionDigits}|${options.maximumFractionDigits}`;
  let format = cache.get(key);
  if (!format) {
    try { format = new Intl.NumberFormat(locale, options); }
    catch { format = new Intl.NumberFormat(undefined, options); } // a lang the browser does not know
    cache.set(key, format);
  }
  return format;
}

/**
 * A number the way people write it in the language of the page, with its unit.
 * Without digits it keeps up to two decimals.
 */
export function format(element: Element, value: number, unit = '', digits?: number): string {
  const places = digits === undefined ? { maximumFractionDigits: 2 } : { minimumFractionDigits: digits, maximumFractionDigits: digits };
  if (unit === '%') return formatter(localeOf(element), { ...places, style: 'percent' }).format(value / 100);
  const number = formatter(localeOf(element), places).format(value);
  return unit ? number + (unit === '°' ? '' : '\u00A0') + unit : number;
}

export const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

/** The nearest allowed step, without the crumbs of floating point. */
export function snap(value: number, min: number, max: number, step: number): number {
  if (!(step > 0)) return clamp(value, min, max);
  const places = Math.max(decimals(step), decimals(min));
  const last = min + Math.floor((max - min) / step + 1e-9) * step;
  return Number(clamp(min + Math.round((value - min) / step) * step, min, Math.max(min, last)).toFixed(places));
}

/** As many decimals as the finest of these numbers, so that a number does not jump while it changes: 21.0, 21.5, 22.0. */
export const digitsOf = (...values: number[]): number => Math.min(2, Math.max(...values.map(decimals)));

function decimals(value: number): number {
  const [digits = '', exponent = '0'] = String(value).split('e');
  return Math.max(0, (digits.split('.')[1]?.length ?? 0) - Number(exponent));
}
