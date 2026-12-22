import type { NeoBedPosition, NeoBedSide, NeoColumn, NeoCommand, NeoListItem, NeoRow, NeoTimelineItem, NeoCookZone, NeoMenuEntry, NeoNavItem, NeoDetector, NeoAlert, NeoFilter, NeoLightColor, NeoLogEntry, NeoOption, NeoPlace, NeoPoint, NeoRoom, NeoSeries, NeoShare, NeoSpan, NeoToastOptions, NeoTreeNode, NeoUptimeState, NeoZone } from '@stuff-by-toby/neo-elements';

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

export const weather: NeoPoint[] = [[-4, 6.3], [-3.2, 6], [-2, 5.4], [-0.5, 5.2], [0.4, 4.8], [1.5, 4.9], [2.6, 4.1], [3, 4.7], [4.1, 4.6], [5.2, 4.2], [6, 3.9], [7.6, 3.2], [8.8, 3.3], [10.2, 2.9], [11.3, 2.1]]
  .map(([x, y], i) => ({ x: x!, y: y!, label: `${i + 1} December` }));

export const users: NeoShare[] = [{ name: 'Radiators', value: 26.5 }, { name: 'Boiler', value: 9.8 }, { name: 'Kitchen', value: 5 }, { name: 'Other', value: 3.5 }];

export const spans: NeoSpan[] = [{ name: 'Living room', low: 18.2, high: 22.4, value: 21.5 }, { name: 'Kitchen', low: 17.5, high: 21.6, value: 21 }, { name: 'Bathroom', low: 19, high: 23.6, value: 23 }, { name: 'Study', low: 15.4, high: 20.1, value: 19 }];

export const roomsDay: NeoSeries[] = [['Living room', 20.6], ['Kitchen', 19.9], ['Bathroom', 21.8], ['Study', 18.2]].map(([name, middle]) => ({
  name: name as string,
  values: Array.from({ length: 24 }, (_, i) => Math.round(((middle as number) + Math.sin((i - 8) / 24 * 2 * Math.PI) * 1.1) * 10) / 10),
}));

export const filters: NeoFilter[] = [{ value: 'kitchen', name: 'Room', label: 'Kitchen' }, { value: 'study', name: 'Room', label: 'Study' }, { value: 'offline', name: 'Status', label: 'Offline' }, { value: 'upstairs', name: 'Floor', label: 'Upstairs' }];

export const entries: NeoLogEntry[] = [['07:08:16', 'Hall motion seen'], ['07:07:29', 'Boiler off'], ['07:06:42', 'Boiler on'], ['07:05:55', 'Kitchen reached 21°'], ['07:05:08', 'Window closed'], ['07:04:21', 'Study radiator is offline'], ['07:03:34', 'Light off upstairs'], ['07:02:47', 'Front door locked']]
  .map(([time, text], i) => ({ time: time!, text: text!, alert: i === 5 }));

export const alerts: NeoAlert[] = [
  { value: 'window', heading: 'Bathroom window is open', note: 'For 14 minutes, heating is on', action: 'Pause heating' },
  { value: 'filter', heading: 'Time for a new filter', note: 'Air purifier, bedroom', mild: true },
];

export const layout: NeoPlace[] = [{ key: 'energy', span: 4 }, { key: 'cost', span: 4 }, { key: 'indoor', span: 4 }, { key: 'rooms', span: 12 }];

export const coverArt = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 92 92'%3E%3Cpath fill='%235A3F86' d='M0 0h92v92H0z'/%3E%3Cpath fill='%23F0805A' d='M0 34h92v40H0z'/%3E%3Ccircle cx='46' cy='44' r='17' fill='%23FFD27A'/%3E%3Cpath fill='%2357306A' d='M0 58q24-14 46-4t46-2v22H0z'/%3E%3Cpath fill='%23B4566F' d='M0 70h92v22H0z'/%3E%3C/svg%3E";

export const sources: NeoOption[] = [{ value: 'tv', label: 'Live TV' }, { value: 'hdmi1', label: 'Game console' }, { value: 'hdmi2', label: 'Streaming box' }];

export const units: NeoOption[] = [{ value: 'c', label: 'Celsius' }, { value: 'f', label: 'Fahrenheit' }, { value: 'k', label: 'Kelvin' }, { value: 'r', label: 'Rankine', disabled: true }];

export const devices: NeoOption[] = ['Bathroom radiator', 'Bedroom lamp', 'Café machine', 'Front door lock', 'Garage door', 'Hall thermostat', 'Kitchen sensor', 'Living room TV', 'Study radiator', 'Washing machine'];

export const roomNames: NeoOption[] = ['Kitchen', 'Living room', 'Bathroom', 'Study', 'Hall', { value: 'Cellar', label: 'Cellar', note: 'Has no radiator', disabled: true }];

export const house: NeoTreeNode[] = [
  { value: 'ground', label: 'Ground floor', children: [{ value: 'hall', label: 'Hall' }, { value: 'kitchen', label: 'Kitchen' }, { value: 'living', label: 'Living room' }] },
  { value: 'upstairs', label: 'Upstairs', children: [{ value: 'study', label: 'Study' }, { value: 'bath', label: 'Bathroom' }] },
  { value: 'outside', label: 'Outside', children: [{ value: 'garage', label: 'Garage' }, { value: 'garden', label: 'Garden', disabled: true }] },
];

export const plans: NeoOption[] = [{ value: 'scheduled', label: 'Scheduled', note: 'Warm when you get up and come home' }, { value: 'steady', label: 'Steady', note: 'The same all day' }, { value: 'away', label: 'Away', note: 'Just enough against frost' }, { value: 'solar', label: 'Solar', note: 'Needs panels on the roof', disabled: true }];

export const saves: NeoOption[] = [{ value: 'copy', label: 'Save as a copy' }, { value: 'close', label: 'Save and close' }, { value: 'cloud', label: 'Save online', disabled: true }];

/** One value a day for the last 16 weeks, up to today; two days have no reading. */
const daysAgo = (n: number) => { const now = new Date(); return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() - n)).toISOString().slice(0, 10); };
export const dailyStart = daysAgo(111);
export const daily = Array.from({ length: 112 }, (_, i) => (i === 40 || i === 41 ? null : Math.round((3.6 + 3.2 * i / 112 + 1.5 * (((i * 7) % 11) / 10)) * 10) / 10));

export const cookZones: NeoCookZone[] = [
  { value: 'back-left', label: 'Back left', level: 0 },
  { value: 'back-right', label: 'Back right', level: 6 },
  { value: 'front-left', label: 'Front left', level: 0, hot: true },
  { value: 'front-right', label: 'Front right', level: 3 },
];
export const drinks: NeoOption[] = [{ value: 'espresso', label: 'Espresso' }, { value: 'coffee', label: 'Coffee' }, { value: 'mug', label: 'Mug' }];
export const programmes: NeoOption[] = [{ value: 'smoothie', label: 'Smoothie' }, { value: 'ice', label: 'Crush ice' }, { value: 'soup', label: 'Soup' }, { value: 'manual', label: 'Manual' }];
export const amounts: NeoOption[] = [{ value: '250', label: '250 ml' }, { value: '500', label: '500 ml' }, { value: '1000', label: '1 l' }, { value: '2000', label: '2 l' }];
export const waters: NeoOption[] = [{ value: 'cold', label: 'Cold' }, { value: 'warm', label: 'Warm' }, { value: 'hot', label: 'Hot' }];
export const sprays: NeoOption[] = [{ value: 'eco', label: 'Eco' }, { value: 'normal', label: 'Normal' }, { value: 'rain', label: 'Rain' }];
export const detectors: NeoDetector[] = [
  { value: 'kitchen', label: 'Kitchen', kind: 'smoke', state: 'clear', battery: 92 },
  { value: 'hall', label: 'Hall', kind: 'both', state: 'clear', battery: 78 },
  { value: 'bedroom', label: 'Bedroom', kind: 'smoke', state: 'clear', battery: 14 },
];
export const fireTimers: NeoOption[] = [{ value: '', label: 'No timer' }, { value: '1', label: '1 h' }, { value: '2', label: '2 h' }, { value: '4', label: '4 h' }];
export const bedPositions: NeoBedPosition[] = [
  { value: 'flat', label: 'Flat' },
  { value: 'read', label: 'Read', head: 32, foot: 8 },
  { value: 'tv', label: 'TV', head: 45, foot: 14 },
  { value: 'zero', label: 'Zero G', head: 20, foot: 30 },
];
export const bedSides: NeoBedSide[] = [{ value: 'left', label: 'Left side', warmth: 3 }, { value: 'right', label: 'Right side', warmth: 1 }];

export const cookProgrammes: NeoOption[] = [{ value: 'pressure', label: 'Pressure cook' }, { value: 'slow', label: 'Slow cook' }, { value: 'rice', label: 'Rice' }, { value: 'yogurt', label: 'Yogurt' }, { value: 'steam', label: 'Steam' }];
export const pressures: NeoOption[] = [{ value: 'low', label: 'Low' }, { value: 'high', label: 'High' }];
export const mediaSources: NeoOption[] = [{ value: 'tv', label: 'TV' }, { value: 'hdmi1', label: 'Game console' }, { value: 'hdmi2', label: 'Streaming box' }, { value: 'bt', label: 'Bluetooth' }];
export const soundModes: NeoOption[] = [{ value: 'film', label: 'Film' }, { value: 'music', label: 'Music' }, { value: 'night', label: 'Night' }, { value: 'voice', label: 'Voice' }];
export const freshener: NeoOption[] = [{ value: 'off', label: 'Off' }, { value: 'light', label: 'Light' }, { value: 'medium', label: 'Medium' }, { value: 'strong', label: 'Strong' }];

export const scheduleTabs: NeoOption[] = [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }];
export const events = ['Study reached 21°', 'Heating on', 'Window closed', 'Window opened', 'Front door locked', 'Motion in the hall', 'Washing machine done', 'Lights off', 'Garage closed', 'Robot vacuum docked', 'Hall lights on', 'Alarm set to Away'];

export const sheetActions = [{ icon: 'bolt', label: 'Boost for 30 minutes' }, { icon: 'calendar', label: 'Edit schedule' }, { icon: 'user', label: 'Share with a guest' }];
export const toasts: (NeoToastOptions & { text: string; button: string })[] = [
  { button: 'Save room', text: 'Room saved', kind: 'done' },
  { button: 'Turn all lights off', text: 'All lights are off', action: 'Undo' },
  { button: 'Lose the hub', text: 'The hub is offline', kind: 'error' },
];
export const contextItems = [
  { value: 'rename', icon: 'menu', label: 'Rename', danger: false },
  { value: 'boost', icon: 'bolt', label: 'Boost', danger: false },
  { value: 'remove', icon: 'close', label: 'Remove', danger: true },
];

export const places: NeoNavItem[] = [
  { value: 'overview', label: 'Overview', icon: 'home' },
  { value: 'rooms', label: 'Rooms', icon: 'grid' },
  { value: 'energy', label: 'Energy', icon: 'bolt' },
  { value: 'security', label: 'Security', icon: 'shield', badge: 2 },
  { value: 'automations', label: 'Automations', icon: 'clock' },
];
export const phonePlaces: NeoNavItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'rooms', label: 'Rooms', icon: 'grid' },
  { value: 'energy', label: 'Energy', icon: 'bolt' },
  { value: 'alerts', label: 'Alerts', icon: 'bell', badge: 3 },
  { value: 'settings', label: 'Settings', icon: 'user' },
];
export const sidePlaces: NeoNavItem[] = [
  { value: 'overview', label: 'Overview', icon: 'home' },
  { value: 'rooms', label: 'Rooms', icon: 'grid', children: [
    { value: 'living', label: 'Living room' },
    { value: 'kitchen', label: 'Kitchen' },
    { value: 'bedroom', label: 'Bedroom' },
  ] },
  { value: 'energy', label: 'Energy', icon: 'bolt' },
  { value: 'devices', label: 'Devices', icon: 'lamp', children: [
    { value: 'lights', label: 'Lights' },
    { value: 'heating', label: 'Heating' },
    { value: 'sensors', label: 'Sensors' },
  ] },
  { value: 'alerts', label: 'Alerts', icon: 'bell', badge: 3 },
  { value: 'settings', label: 'Settings', icon: 'user', disabled: true },
];
export const crumbs: NeoNavItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'ground', label: 'Ground floor' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'lights', label: 'Lights' },
  { value: 'ceiling', label: 'Ceiling lamp' },
];
export const setupSteps: NeoOption[] = [
  { value: 'find', label: 'Find', note: 'Search nearby' },
  { value: 'connect', label: 'Connect', note: 'Join the network' },
  { value: 'name', label: 'Name', note: 'Call it something' },
  { value: 'room', label: 'Room', note: 'Put it somewhere' },
];
export const menubarEntries: NeoMenuEntry[] = [
  { label: 'Home', children: [
    { value: 'scene-morning', label: 'Good morning', icon: 'sun' },
    { value: 'scene-night', label: 'Good night', icon: 'moon' },
    { label: 'More scenes', icon: 'grid', children: [
      { value: 'scene-movie', label: 'Movie night' },
      { value: 'scene-away', label: 'Leaving home' },
      { value: 'scene-guests', label: 'Guests' },
    ] },
    { value: 'settings', label: 'Home settings', icon: 'user', divided: true },
  ] },
  { label: 'Devices', children: [
    { value: 'add', label: 'Add a device', icon: 'plus', shortcut: 'Ctrl+N' },
    { label: 'Move to room', icon: 'move', children: [
      { value: 'living', label: 'Living room' },
      { value: 'kitchen', label: 'Kitchen' },
      { label: 'Upstairs', children: [{ value: 'bedroom', label: 'Bedroom' }, { value: 'study', label: 'Study' }] },
    ] },
    { value: 'update', label: 'Update all', icon: 'upload', disabled: true },
    { value: 'unpair', label: 'Unpair', icon: 'close', danger: true, divided: true },
  ] },
  { label: 'View', children: [
    { value: 'grid', label: 'As tiles', icon: 'grid', shortcut: 'Ctrl+1' },
    { value: 'list', label: 'As a list', icon: 'list', shortcut: 'Ctrl+2' },
  ] },
  { value: 'help', label: 'Help' },
];
export const addEntries: NeoMenuEntry[] = [
  { label: 'Device', icon: 'lamp', children: [
    { value: 'light', label: 'Light', icon: 'bulb' },
    { value: 'plug', label: 'Plug', icon: 'outlet' },
    { label: 'Sensor', icon: 'thermometer', children: [
      { value: 'motion', label: 'Motion' },
      { value: 'door', label: 'Door or window' },
      { value: 'climate', label: 'Temperature' },
    ] },
  ] },
  { value: 'room', label: 'Room', icon: 'home' },
  { value: 'scene', label: 'Scene', icon: 'sun' },
  { value: 'rule', label: 'Automation', icon: 'clock', divided: true },
];
export const commands: NeoCommand[] = [
  { value: 'lights-off', label: 'Turn all lights off', group: 'Actions', icon: 'bulb', keywords: 'lamp dark', shortcut: 'Ctrl+L' },
  { value: 'lock', label: 'Lock every door', group: 'Actions', icon: 'lock' },
  { value: 'away', label: 'Set the alarm to Away', group: 'Actions', icon: 'shield' },
  { value: 'scene-movie', label: 'Movie night', group: 'Scenes', icon: 'tv' },
  { value: 'scene-night', label: 'Good night', group: 'Scenes', icon: 'moon' },
  { value: 'kitchen', label: 'Kitchen', group: 'Rooms', icon: 'grid' },
  { value: 'living', label: 'Living room', group: 'Rooms', icon: 'grid' },
  { value: 'energy', label: 'Energy this week', group: 'Go to', icon: 'bolt' },
  { value: 'restart', label: 'Restart the hub', group: 'Actions', icon: 'power', disabled: true },
];

// Data display
export const deviceColumns: NeoColumn[] = [
  { key: 'device', label: 'Device', sortable: true, width: '34%' },
  { key: 'room', label: 'Room', sortable: true, width: '22%' },
  { key: 'battery', label: 'Battery', numeric: true, sortable: true, unit: ' %', width: '18%' },
  { key: 'status', label: 'Status', tones: { Heating: 'accent', Idle: 'quiet', Offline: 'danger' } },
];
export const deviceRows: NeoRow[] = [
  { id: 'hall', device: 'Hall thermostat', room: 'Hall', battery: 82, status: 'Heating' },
  { id: 'kitchen', device: 'Kitchen sensor', room: 'Kitchen', battery: 64, status: 'Idle' },
  { id: 'study', device: 'Study radiator', room: 'Study', battery: 9, status: 'Offline' },
  { id: 'bath', device: 'Bathroom radiator', room: 'Bathroom', battery: 71, status: 'Heating' },
  { id: 'bed', device: 'Bedroom radiator', room: 'Bedroom', battery: 47, status: 'Idle' },
];
export const houseDevices: NeoTreeNode[] = [
  { value: 'ground', label: 'Ground floor', icon: 'home', children: [
    { value: 'hall', label: 'Hall', children: [{ value: 'hall-thermostat', label: 'Thermostat', icon: 'thermometer' }, { value: 'hall-lights', label: 'Ceiling lights', icon: 'bulb' }] },
    { value: 'kitchen', label: 'Kitchen', children: [{ value: 'kitchen-sensor', label: 'Sensor', icon: 'thermometer' }, { value: 'kettle', label: 'Kettle', icon: 'kettle' }] },
    { value: 'living', label: 'Living room', children: [{ value: 'tv', label: 'TV', icon: 'tv' }, { value: 'speaker', label: 'Speaker', icon: 'speaker' }] },
  ] },
  { value: 'first', label: 'First floor', icon: 'home', children: [
    { value: 'study', label: 'Study', children: [{ value: 'study-radiator', label: 'Radiator', note: 'Offline', icon: 'flame' }] },
    { value: 'bath', label: 'Bathroom', children: [{ value: 'bath-radiator', label: 'Radiator', icon: 'flame' }] },
  ] },
  { value: 'garden', label: 'Garden', icon: 'leaf', disabled: true },
];
export const roomList: NeoListItem[] = [
  { value: 'kitchen', label: 'Kitchen', note: 'Heating to 21°', mark: 'K', meta: '19.5°' },
  { value: 'study', label: 'Study', note: 'Offline', mark: 'S', meta: '17.0°', danger: true },
  { value: 'bath', label: 'Bathroom', note: 'Reached its target', mark: 'B', meta: '23.0°' },
  { value: 'bed', label: 'Bedroom', note: 'Eco until 21:00', mark: 'B', meta: '18.0°' },
];
export const heatingDay: NeoTimelineItem[] = [
  { label: 'Heating on', note: 'Study, to 21°', time: '06:30', datetime: '2026-12-22T06:30' },
  { label: 'Everyone left', note: 'Eco started', time: '08:10', datetime: '2026-12-22T08:10' },
  { label: 'Study radiator offline', note: 'Battery at 9 %', time: '11:52', datetime: '2026-12-22T11:52', state: 'danger' },
  { label: 'Heating on', note: 'Kitchen, to 20°', time: '16:45', datetime: '2026-12-22T16:45', state: 'ahead' },
  { label: 'Night', note: 'Everything to 17°', time: '22:30', datetime: '2026-12-22T22:30', state: 'ahead' },
];
export const deviceDay: NeoTimelineItem[] = [
  { label: 'Front door unlocked', note: 'By Alex', time: '07:58', icon: 'unlock' },
  { label: 'Alarm set to Away', time: '08:12', icon: 'shield' },
  { label: 'Washing machine running', note: '40 minutes left', time: 'Now', icon: 'drop', state: 'now' },
  { label: 'Robot vacuum', note: 'Living room and hall', time: '14:00', icon: 'robot', state: 'ahead' },
];
export const warmUp: NeoOption[] = [
  { value: 'bath', label: 'Bathroom' }, { value: 'kitchen', label: 'Kitchen' }, { value: 'living', label: 'Living room' }, { value: 'study', label: 'Study' },
];
export const homeScreen: NeoOption[] = [
  { value: 'lights', label: 'Lights' }, { value: 'heating', label: 'Heating' }, { value: 'cameras', label: 'Cameras' }, { value: 'locks', label: 'Locks' },
  { value: 'energy', label: 'Energy' }, { value: 'garden', label: 'Garden' }, { value: 'media', label: 'Media' },
];
