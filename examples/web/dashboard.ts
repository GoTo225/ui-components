import 'neo-tokens/tokens.css';
import '../../storybook/shared/page.css';
import 'neo-core';
import type { NeoBarChart, NeoSegmented, NeoSwitch, NeoUptimeState, NeoWidget } from 'neo-core';

const get = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const round = (value: number) => Math.round(value * 100) / 100;
// Always the same "random" numbers, so that pictures of this page can be compared.
const noise = (i: number, k: number) => {
  const value = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

get<NeoSwitch>('dark').addEventListener('change', (event) => {
  document.documentElement.dataset['theme'] = (event.target as NeoSwitch).checked ? 'dark' : 'light';
});

const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const use = get<NeoBarChart>('use');
const temperature = get<HTMLElementTagNameMap['neo-line-chart']>('temperature');

function show(range: string): void {
  if (range === 'Week') {
    use.labels = days;
    use.series = [
      { name: 'Heating', values: [3.5, 3.2, 4.1, 4.2, 3.5, 4.7, 3.3] },
      { name: 'Hot water', values: [1.3, 1.3, 1.6, 1.4, 1.2, 1.6, 1.4] },
      { name: 'Devices', values: [1.4, 1, 1.5, 1.3, 1.2, 1.3, .8] },
    ];
    temperature.labels = days;
    temperature.series = [
      { name: 'Indoors', values: [21.4, 21.1, 20.1, 20, 21.2, 20.1, 20.4] },
      { name: 'Outside', values: [4, 7.8, 3.2, 3.4, 2.1, 2.4, 5.5] },
    ];
    return;
  }
  const count = range === 'Day' ? 24 : 30;
  const labels = Array.from({ length: count }, (_, i) => (range === 'Day' ? `${i}:00` : `${i + 1}.`));
  const day = (i: number) => (range === 'Day' ? .12 + .42 * Math.exp(-((i - 7) ** 2) / 5) + .46 * Math.exp(-((i - 19) ** 2) / 9) : 5.4 + 2.2 * noise(i, 2));
  use.labels = labels;
  use.series = [.58, .22, .2].map((part, k) => ({ name: ['Heating', 'Hot water', 'Devices'][k]!, values: labels.map((_, i) => round(day(i) * part * (.9 + .2 * noise(i, k)))) }));
  temperature.labels = labels;
  temperature.series = [
    { name: 'Indoors', values: labels.map((_, i) => round(20 + 1.4 * noise(i, 6))) },
    { name: 'Outside', values: labels.map((_, i) => (i === 10 || i === 11 ? null : round(2 + 6 * noise(i, 8)))) },
  ];
}
show('Week');
get<NeoSegmented>('range').addEventListener('change', (event) => show((event.target as NeoSegmented).value));

get('table').addEventListener('click', (event) => {
  use.table = !use.table;
  (event.currentTarget as HTMLElement).textContent = use.table ? 'Show chart' : 'Show numbers';
});
document.addEventListener('neo-select', (event) => { use.layout = event.detail.value as NeoBarChart['layout']; });

const heat = get<HTMLElementTagNameMap['neo-heatmap']>('heat');
const weekday = [.2, .2, .25, 1.1, .9, .5, .6, .5, .9, 1.6, 1.3, .5];
const weekend = [.25, .2, .2, .4, .9, 1.1, 1.2, .9, .9, 1.5, 1.3, .7];
heat.rows = days;
heat.columns = weekday.map((_, i) => `${i * 2}:00`);
heat.values = days.map((_, i) => (i > 4 ? weekend : weekday).map((value, k) => round(value * (.8 + .2 * noise(i, k)))));

const humidity = get<HTMLElementTagNameMap['neo-line-chart']>('humidity');
humidity.labels = Array.from({ length: 25 }, (_, i) => `${i}:00`);
humidity.series = [{ name: 'Humidity', values: [52, 51, 51, 51, 50, 51, 53, 66, 77, 65, 54, 51, 52, 52, 52, 51, 51, 50, 51, 53, 55, 57, 56, 53, 51] }];

for (const [label, down] of [['Hub', []], ['Kitchen sensor', [12]], ['Study radiator', [6, 7, 28, 29]]] as [string, number[]][]) {
  const uptime = document.createElement('neo-uptime');
  uptime.label = label;
  uptime.days = Array.from({ length: 30 }, (_, i): NeoUptimeState => (down.includes(i) ? 'down' : 'up'));
  get('uptime').append(uptime);
}

get<NeoWidget>('broken').addEventListener('neo-retry', (event) => {
  const widget = event.currentTarget as NeoWidget;
  widget.state = 'loading';
  setTimeout(() => {
    widget.innerHTML = '<neo-stat value="96" unit="l" change="Today"></neo-stat>';
    widget.state = 'ready';
  }, 900);
});

declare global {
  interface DocumentEventMap { 'neo-select': CustomEvent<{ value: string }> }
}
