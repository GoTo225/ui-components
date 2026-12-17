import type { NeoLightColor, NeoOption, NeoRoom, NeoSeries, NeoShare, NeoUptimeState, NeoZone } from 'neo-core';

export const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export const use: NeoSeries[] = [
  { name: 'Heating', values: [3.5, 3.2, 4.1, 4.2, 3.5, 4.7, 3.3] },
  { name: 'Hot water', values: [1.3, 1.3, 1.6, 1.4, 1.2, 1.6, 1.4] },
  { name: 'Devices', values: [1.4, 1, 1.5, 1.3, 1.2, 1.3, 0.8] },
];

export const temperature: NeoSeries[] = [
  { name: 'Indoors', values: [21.4, 21.1, 20.1, 20, 21.2, 20.1, 20.4] },
  { name: 'Outside', values: [4, 7.8, 3.2, 3.4, 2.1, 2.4, 5.5] },
];

export const humidity: NeoSeries[] = [{ name: 'Humidity', values: [52, 51, 50, 53, 77, 54, 52, 51, 50, 53, 57, 53, 51] }];
export const hours = humidity[0]!.values.map((_, i) => `${i * 2}:00`);

export const parts: NeoShare[] = [{ name: 'Heating', value: 26.5 }, { name: 'Hot water', value: 9.8 }, { name: 'Devices', value: 8.5 }];

export const heat = days.map((_, i) => [0.2, 0.2, 0.25, 1.1, 0.9, 0.5, 0.6, 0.5, 0.9, 1.6, 1.3, 0.5].map((value, k) => Math.round(value * (0.8 + ((i * 5 + k * 3) % 7) / 20) * 100) / 100));
export const heatHours = heat[0]!.map((_, i) => `${i * 2}:00`);

export const uptime = Array.from({ length: 30 }, (_, i): NeoUptimeState => (i === 12 ? 'down' : i < 2 ? 'unknown' : 'up'));

export const outputs: NeoOption[] = [{ value: 'kitchen', label: 'Kitchen speaker' }, { value: 'tv', label: 'Living room TV' }, { value: 'all', label: 'Whole house' }];

export const colors: NeoLightColor[] = [{ name: 'Warm white', color: '#FFC873' }, { name: 'Cool white', color: '#D5E6FF' }, { name: 'Rose', color: '#E8709A' }, { name: 'Green', color: '#62CB90' }];

export const rooms: NeoRoom[] = [
  { value: 'living', label: 'Living room', note: '21.5°', x: 0, y: 0, width: 44, height: 60, icons: ['tv'] },
  { value: 'kitchen', label: 'Kitchen', note: '21.0°', x: 44, y: 0, width: 32, height: 60, icons: ['coffee'] },
  { value: 'study', label: 'Study', note: '19.0°', x: 76, y: 0, width: 24, height: 60, alert: true },
  { value: 'hall', label: 'Hall', note: '19.5°', x: 0, y: 60, width: 58, height: 40, icons: ['lock'] },
  { value: 'bath', label: 'Bathroom', note: '23.0°', x: 58, y: 60, width: 42, height: 40, icons: ['drop'] },
];

export const zones: NeoZone[] = [{ value: 'lawn', label: 'Lawn', minutes: 10 }, { value: 'roses', label: 'Roses', minutes: 10, done: 6 }, { value: 'vegetables', label: 'Vegetables', minutes: 10 }];

export const triggers: NeoOption[] = [{ value: 'sunset', label: 'The sun sets' }, { value: 'door', label: 'The front door opens' }];
export const conditions: NeoOption[] = [{ value: 'home', label: 'Someone is home' }, { value: 'away', label: 'Nobody is home' }];
export const actions: NeoOption[] = [{ value: 'evening', label: 'Blinds down, lights 40 %' }, { value: 'hall', label: 'Hall light on' }];

/** Stands in for the picture of a camera. */
export const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><path fill="#5A3F86" d="M0 0h600v400H0z"/><path fill="#F0805A" d="M0 190h600v140H0z"/><circle cx="300" cy="180" r="60" fill="#FFD27A"/><path fill="#8E4A7E" d="M0 250l110-90 120 100 130-110 120 100 120-70v150H0z"/><path fill="#B4566F" d="M0 310h600v90H0z"/></svg>')}`;
