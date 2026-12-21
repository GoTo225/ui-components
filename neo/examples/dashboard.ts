import '@stuff-by-toby/neo-tokens/tokens.css';
import '../storybook-shared/page.css';
import '@stuff-by-toby/neo-elements';
import type { NeoAlerts, NeoBarChart, NeoBoard, NeoLog, NeoLogEntry, NeoMultiples, NeoScatter, NeoSegmented, NeoSwitch, NeoUptimeState, NeoWidget } from '@stuff-by-toby/neo-elements';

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

// One value a day for the last 16 weeks; two days have no reading.
const daily = get<HTMLElementTagNameMap['neo-calendar-heat']>('daily');
const today = new Date();
const first = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() - 111));
daily.start = first.toISOString().slice(0, 10);
daily.values = Array.from({ length: 112 }, (_, i) => (i === 40 || i === 41 ? null : round(3.6 + 3.2 * i / 112 + 1.5 * noise(i, 41))));
const week = daily.values.slice(-7).filter((value): value is number => value !== null);
daily.note = `This week: ${round(week.reduce((a, b) => a + b, 0) / week.length).toFixed(1)} kWh a day`;

const humidity = get<HTMLElementTagNameMap['neo-line-chart']>('humidity');
humidity.labels = Array.from({ length: 25 }, (_, i) => `${i}:00`);
humidity.series = [{ name: 'Humidity', values: [52, 51, 51, 51, 50, 51, 53, 66, 77, 65, 54, 51, 52, 52, 52, 51, 51, 50, 51, 53, 55, 57, 56, 53, 51] }];

for (const [label, down] of [['Hub', []], ['Kitchen sensor', [12]], ['Study radiator', [6, 7, 28, 29]]] as [string, number[]][]) {
  const uptime = document.createElement('neo-uptime');
  uptime.label = label;
  uptime.days = Array.from({ length: 30 }, (_, i): NeoUptimeState => (down.includes(i) ? 'down' : 'up'));
  get('uptime').append(uptime);
}

get('edit').addEventListener('click', (event) => {
  const board = get<NeoBoard>('board');
  board.editing = !board.editing;
  (event.currentTarget as HTMLElement).textContent = board.editing ? 'Done' : 'Edit layout';
});

get<NeoScatter>('weather').points = Array.from({ length: 31 }, (_, i) => {
  const x = round(-4 + 16 * noise(i, 4));
  return { x: Math.round(x * 10) / 10, y: round(Math.max(.4, 4.6 - x * .25 + noise(i, 5))), label: `${i + 1} December` };
});

get<NeoMultiples>('small').series = [['Living room', 20.6], ['Kitchen', 19.9], ['Bathroom', 21.8], ['Study', 18.2]].map(([name, middle], k) => ({
  name: name as string,
  values: Array.from({ length: 24 }, (_, i) => round((middle as number) + Math.sin((i - 8) / 24 * 2 * Math.PI) * 1.1 + noise(i, k) * .4)),
}));

const alerts = get<NeoAlerts>('alerts');
alerts.alerts = [
  { value: 'window', heading: 'Bathroom window is open', note: 'For 14 minutes, heating is on', action: 'Pause heating' },
  { value: 'radiator', heading: 'Study radiator is offline', note: 'Battery at 9 %', action: 'Remind me tonight' },
];
alerts.addEventListener('neo-action', (event) => {
  alerts.alerts = alerts.alerts.filter((one) => one.value !== event.detail.value);
  (alerts.parentElement as NeoWidget).note = alerts.alerts.length === 1 ? '1 thing' : 'All settled';
});

const log = get<NeoLog>('log');
const happened = ['Hall motion seen', 'Boiler off', 'Boiler on', 'Kitchen reached 21°', 'Window closed', 'Light off upstairs', 'Front door locked', 'Robot back at the dock'];
const entry = (i: number): NeoLogEntry => ({ time: new Date(Date.UTC(2026, 11, 15, 7, 8, 16) + i * 47_000).toISOString().slice(11, 19), text: happened[(i % 8 + 8) % 8]! });
let newest = 0;
log.entries = [...Array.from({ length: 13 }, (_, i) => entry(-i)), { time: '06:51:02', text: 'Study radiator is offline', alert: true }];
setInterval(() => { if (log.following) log.entries = [entry(++newest), ...log.entries].slice(0, 100); }, 4000);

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
  interface HTMLElementEventMap { 'neo-action': CustomEvent<{ value: string }> }
}
