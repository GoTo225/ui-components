import type { NeoLightColor, NeoOption, NeoSeries, NeoShare, NeoUptimeState } from 'neo-core';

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
