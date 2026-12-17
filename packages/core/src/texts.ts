/**
 * Every word the components say on their own. They are English until the app changes them:
 * call setTexts once, before the first component renders.
 */
export const texts = {
  on: 'On',
  off: 'Off',
  retry: 'Try again',
  loading: 'Loading',
  empty: 'Nothing here yet',
  failed: 'This could not be loaded',
  total: 'Total',
  limit: 'Limit',
  category: 'Category',
  less: 'Less',
  more: 'More',
  noValue: 'No value',
  daysUp: '{up} of {all} days',
  up: 'Up',
  down: 'Down',
  unknown: 'Unknown',
  offline: 'Offline',
  brightness: 'Brightness',
  colour: 'Colour',
  open: 'Open',
  closed: 'Closed',
  partlyClosed: '{value} closed',
  openFully: 'Open fully',
  halfway: 'Halfway',
  closeFully: 'Close fully',
  slatAngle: 'Slat angle',
  target: 'Target temperature',
  now: '{value} now',
  warmer: 'Warmer',
  colder: 'Colder',
  mode: 'Mode',
  heat: 'Heat',
  cool: 'Cool',
  auto: 'Auto',
  heatTo: 'Heat to',
  coolTo: 'Cool to',
  keepAt: 'Keep at',
  speed: 'Speed',
  level: 'Level {value}',
  swing: 'Swing side to side',
  locked: 'Locked',
  unlocked: 'Unlocked',
  holdToUnlock: 'Hold to unlock',
  tapToLock: 'Tap to lock',
  lock: 'Lock',
  unlock: 'Unlock',
  working: 'One moment',
  armedHome: 'At home',
  armedAway: 'Away',
  alarmOff: 'Alarm is off',
  alarmHome: 'Guarding doors and windows',
  alarmAway: 'Guarding the whole house',
  alarmRinging: 'Alarm',
  play: 'Play',
  pause: 'Pause',
  previous: 'Previous',
  next: 'Next',
  volume: 'Volume',
  output: 'Play on',
};

export type NeoTexts = typeof texts;

/** Changes the words, for example to another language. Leave out what should stay as it is. */
export function setTexts(changes: Partial<NeoTexts>): void {
  Object.assign(texts, changes);
}

/** Puts values into a text: fill('{value} now', { value: '20°' }). */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole));
}
