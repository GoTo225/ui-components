import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
});
test.afterEach(() => expect(errors).toEqual([]));

/** Drags inside an element, with places from 0 to 1. */
async function drag(page: Page, element: Locator, from: [number, number], to: [number, number]) {
  await element.scrollIntoViewIfNeeded();
  const box = (await element.boundingBox())!;
  const at = ([x, y]: [number, number]) => [box.x + box.width * x, box.y + box.height * y] as const;
  await page.mouse.move(...at(from));
  await page.mouse.down();
  await page.mouse.move(...at(to), { steps: 6 });
  await page.mouse.up();
}
const last = (page: Page) => page.locator('#last');

test.describe('smart home', () => {
  test.beforeEach(({ page }) => page.goto('/home.html'));

  test('a tile switches, and says so', async ({ page }) => {
    const gate = page.getByRole('button', { name: 'Garden gate, Closed' });
    await gate.click();
    await expect(page.getByRole('button', { name: 'Garden gate, Open' })).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Space');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Garden gate, Open' })).toBeVisible();
    await page.keyboard.press('Space');
    await expect(gate).toHaveAttribute('aria-pressed', 'false');
    const offline = page.getByRole('button', { name: 'Study radiator, Offline' });
    await offline.click({ force: true });
    await expect(offline).toHaveAttribute('aria-pressed', 'false');
  });

  test('the light: bulb, brightness and colour', async ({ page }) => {
    const light = page.locator('neo-light');
    const bulb = light.getByRole('button', { name: 'Ceiling light' });
    await bulb.click();
    await expect(last(page)).toHaveText('Ceiling light: on = false');
    const slider = light.getByRole('slider', { name: 'Brightness' });
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(bulb).toHaveAttribute('aria-pressed', 'true');
    await expect(last(page)).toHaveText('Ceiling light: brightness = 71');
    await page.keyboard.press('Home');
    await expect(slider).toHaveAttribute('aria-valuetext', '1%');
    await drag(page, slider, [.1, .75], [1, .75]);
    await expect(slider).toHaveAttribute('aria-valuenow', '100');
    await light.getByRole('radio', { name: 'Violet' }).click();
    await expect(last(page)).toHaveText('Ceiling light: color = #9A86F0');
    await page.keyboard.press('ArrowRight');
    await expect(light.getByRole('radio', { name: 'Green' })).toBeChecked();
  });

  test('a dimmer: tap switches and remembers, dragging dims', async ({ page }) => {
    const lamp = page.getByRole('slider', { name: 'Lamp', exact: true });
    await lamp.click({ position: { x: 30, y: 80 } });
    await expect(lamp).toHaveAttribute('aria-valuetext', 'Off');
    await lamp.click({ position: { x: 30, y: 80 } });
    await expect(lamp).toHaveAttribute('aria-valuenow', '45');
    await drag(page, lamp, [.5, .5], [.5, .3]);
    expect(Number(await lamp.getAttribute('aria-valuenow'))).toBeGreaterThan(60);
    const before = await lamp.getAttribute('aria-valuenow');
    await drag(page, lamp, [.5, .1], [.5, 1.4]);
    await expect(lamp).toHaveAttribute('aria-valuenow', '0');
    await page.keyboard.press('Space');
    await expect(lamp).toHaveAttribute('aria-valuenow', before!);
  });

  test('a blind: buttons, dragging and keys', async ({ page }) => {
    const cover = page.locator('neo-cover').first();
    const view = cover.getByRole('slider', { name: 'Living room blind' });
    await cover.getByRole('button', { name: 'Close fully' }).click();
    await expect(view).toHaveAttribute('aria-valuetext', 'Closed');
    await drag(page, view, [.5, .9], [.5, .25]);
    const value = Number(await view.getAttribute('aria-valuenow'));
    expect(value).toBeGreaterThan(20);
    expect(value).toBeLessThan(30);
    await page.keyboard.press('Home');
    await expect(view).toHaveAttribute('aria-valuetext', 'Open');
    await cover.getByRole('slider', { name: 'Slat angle' }).press('End');
    await expect(last(page)).toHaveText('Living room blind: tilt = 90');
  });

  test('the thermostat: dial, buttons and modes', async ({ page }) => {
    const thermostat = page.locator('neo-thermostat').first();
    const dial = thermostat.getByRole('slider', { name: 'Living room' });
    await thermostat.getByRole('button', { name: 'Warmer' }).click();
    await expect(last(page)).toHaveText('Living room: target = 22');
    await drag(page, dial, [.5, .06], [.94, .5]);
    const value = Number(await dial.getAttribute('aria-valuenow'));
    expect(value).toBeGreaterThanOrEqual(26);
    expect(value).toBeLessThanOrEqual(27);
    // On past the end: it stays there and does not jump to the lowest value.
    await drag(page, dial, [.94, .5], [.4, .97]);
    expect(Number(await dial.getAttribute('aria-valuenow'))).toBeGreaterThanOrEqual(26);
    await dial.press('ArrowDown');
    await thermostat.getByRole('radio', { name: 'Off' }).click();
    await expect(last(page)).toHaveText('Living room: mode = off');
    await expect(dial).toHaveAttribute('aria-disabled', 'true');
  });

  test('the lock needs holding to open', async ({ page }) => {
    const lock = page.locator('neo-lock');
    const unlock = lock.getByRole('button', { name: 'Unlock, Front door' });
    await unlock.click();
    await expect(lock).toHaveAttribute('locked');
    await unlock.click({ delay: 900 });
    await expect(lock).not.toHaveAttribute('locked');
    await expect(lock).not.toHaveAttribute('busy');
    const close = lock.getByRole('button', { name: 'Lock, Front door' });
    await close.click();
    await expect(lock).toHaveAttribute('locked');
    await expect(lock).not.toHaveAttribute('busy');
    for (const key of ['Space', 'Enter']) {
      await unlock.focus();
      await page.keyboard.press(key);
      await expect(lock).toHaveAttribute('locked');
      await page.keyboard.press(key, { delay: 900 });
      await expect(lock).not.toHaveAttribute('locked');
      await expect(lock).not.toHaveAttribute('busy');
      await close.focus();
      await page.keyboard.press(key);
      await expect(lock).toHaveAttribute('locked');
      await expect(lock).not.toHaveAttribute('busy');
    }
    // What a screen reader does: a click without pointer or keys.
    await unlock.evaluate((button: HTMLElement) => button.click());
    await expect(lock).not.toHaveAttribute('locked');
  });

  test('fan, alarm and speaker report one change each', async ({ page }) => {
    await page.evaluate(() => {
      const seen: string[] = [];
      Object.assign(window, { seen });
      for (const type of ['input', 'change', 'neo-select', 'neo-open', 'neo-next']) {
        document.addEventListener(type, (event) => seen.push(`${type} ${(event.target as Element).localName} ${(event as CustomEvent).detail?.property ?? ''}`.trim()));
      }
    });
    await page.locator('neo-fan').getByRole('radio', { name: 'Auto' }).click();
    await page.locator('neo-fan').getByRole('switch').click();
    await page.locator('neo-alarm').getByRole('radio', { name: 'Away' }).click();
    const media = page.locator('neo-media').first();
    await media.getByRole('button', { name: 'Pause' }).click();
    await media.getByRole('button', { name: 'Next' }).click();
    await media.getByRole('button', { name: 'Play on Kitchen speaker' }).click();
    await page.getByRole('menuitem', { name: 'Whole house' }).click();
    await expect(media.getByRole('button', { name: 'Play on Whole house' })).toBeFocused();
    const both = (name: string) => [`input ${name}`, `change ${name}`];
    expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([
      ...both('neo-fan speed'), ...both('neo-fan swing'), ...both('neo-alarm mode'), ...both('neo-media playing'), 'neo-next neo-media', ...both('neo-media output'),
    ]);
  });
});

test.describe('appliances', () => {
  test.beforeEach(({ page }) => page.goto('/home.html'));

  test('a doorbell: answering talks, ignoring does not', async ({ page }) => {
    const camera = page.locator('neo-camera');
    await expect(camera.getByRole('alert')).toContainText('Someone is at the door');
    await camera.getByRole('button', { name: 'Answer' }).click();
    await expect(camera.getByText('Someone is at the door')).toHaveCount(0);
    const talk = camera.getByRole('button', { name: 'Talk' });
    await expect(talk).toHaveAttribute('aria-pressed', 'true');
    // The button that was pressed is gone, so the focus must have gone somewhere useful.
    await expect(camera.getByRole('button', { name: 'Pause' })).toBeFocused();
    await talk.click();
    await camera.evaluate((element) => { (element as HTMLElement & { ringing: boolean }).ringing = true; });
    await camera.getByRole('button', { name: 'Ignore' }).click();
    await expect(last(page)).toHaveText('Front door: ringing = false');
    await expect(talk).toHaveAttribute('aria-pressed', 'false');
    await camera.getByRole('button', { name: 'Pause' }).click();
    await expect(camera.getByRole('status')).toHaveText('Paused');
    await camera.getByRole('button', { name: 'Take a picture' }).click();
    await expect(last(page)).toHaveText('Front door: picture saved');
  });

  test('a camera pauses and continues its video', async ({ page }) => {
    await page.evaluate(() => {
      const calls: string[] = [];
      Object.assign(window, { calls });
      const video = document.createElement('video');
      video.pause = () => { calls.push('pause'); };
      video.play = () => { calls.push('play'); return Promise.reject(new Error('no source')); };
      document.querySelector('neo-camera')!.replaceChildren(video);
    });
    const camera = page.locator('neo-camera');
    await camera.getByRole('button', { name: 'Pause' }).click();
    await camera.getByRole('button', { name: 'Play' }).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { calls: string[] }).calls)).toEqual(['pause', 'play']);
  });

  test('the floor plan switches lights by room', async ({ page }) => {
    const plan = page.locator('neo-floor-plan');
    await plan.getByRole('button', { name: 'Kitchen 21.0°' }).click();
    await expect(last(page)).toHaveText('Floor plan: lit = living,hall,kitchen');
    await plan.getByRole('button', { name: /^Living room/ }).press('Enter');
    await expect(last(page)).toHaveText('Floor plan: lit = hall,kitchen');
    await expect(plan.getByRole('button', { name: /Study.*Needs attention/ })).toHaveAttribute('aria-pressed', 'false');
  });

  test('a rule is chosen from glass menus', async ({ page }) => {
    const rule = page.locator('neo-rule');
    await rule.getByRole('button', { name: 'When The sun sets' }).click();
    await page.getByRole('menuitem', { name: 'The front door opens' }).click();
    await expect(last(page)).toHaveText('Evening: trigger = door');
    await expect(rule.getByRole('button', { name: 'When The front door opens' })).toBeFocused();
    await expect(rule.getByText('When the front door opens and someone is home')).toBeVisible();
    await rule.getByRole('switch').click();
    await expect(last(page)).toHaveText('Evening: active = false');
  });

  test('the robot: rooms, pause, dock, find', async ({ page }) => {
    const robot = page.locator('neo-robot');
    for (const name of ['Living room', 'Kitchen']) await robot.getByRole('button', { name }).click();
    await expect(robot.getByText('Everywhere')).toBeVisible();
    await robot.getByRole('button', { name: 'Pause' }).click();
    await expect(robot.getByText('Paused')).toBeVisible();
    await robot.getByRole('button', { name: 'Resume' }).click();
    const dock = robot.getByRole('button', { name: 'Send to the dock' });
    await dock.click();
    await expect(last(page)).toHaveText('Robot vacuum: state = returning');
    await expect(dock).toBeDisabled();
    await robot.getByRole('button', { name: 'Play a sound' }).click();
    await expect(last(page)).toHaveText('Robot vacuum: beep');
  });

  test('the washing machine tells the time left', async ({ page }) => {
    const machine = page.locator('neo-cycle');
    const progress = machine.getByRole('progressbar');
    await expect(progress).toHaveAttribute('aria-valuetext', '38 minutes left');
    await expect(machine.locator('[aria-current=step]')).toHaveText('Rinse');
    await machine.getByRole('button', { name: 'Pause' }).click();
    await expect(progress).toHaveAttribute('aria-valuetext', 'Paused, 38 minutes left');
    await machine.evaluate((element) => { Object.assign(element, { state: 'ready', remaining: 98 }); });
    await expect(machine.getByText('1:38')).toBeVisible();
    await machine.getByRole('button', { name: 'Start' }).click();
    await expect(last(page)).toHaveText('Washing machine: state = running');
  });

  test('charger and humidifier: set by dragging and by keys', async ({ page }) => {
    const charger = page.locator('neo-charger');
    await charger.getByRole('slider', { name: 'Stop at' }).press('End');
    await expect(charger.getByRole('img')).toHaveAttribute('aria-label', '64% charged, Charging, Stop at 100%');
    await charger.getByRole('switch').click();
    await expect(last(page)).toHaveText('Car: night = false');
    const tank = page.locator('neo-level').getByRole('slider');
    await drag(page, tank, [.5, .9], [.5, .25]);
    await expect(tank).toHaveAttribute('aria-valuenow', '60');
    await expect(last(page)).toHaveText('Target humidity: target = 60');
    await tank.press('Home');
    await expect(tank).toHaveAttribute('aria-valuetext', '30%, 42% now');
  });

  test('oven, watering, feeder and network', async ({ page }) => {
    const oven = page.locator('neo-cooker').first();
    await oven.getByRole('button', { name: 'Warmer' }).click();
    await expect(last(page)).toHaveText('Oven: temperature = 185');
    await oven.getByRole('radio', { name: 'Grill' }).click();
    await expect(last(page)).toHaveText('Oven: mode = grill');
    await oven.getByRole('slider', { name: 'Timer' }).press('ArrowRight');
    await expect(last(page)).toHaveText('Oven: timer = 40');
    await oven.getByRole('button', { name: 'Start' }).click();
    await expect(oven.getByRole('button', { name: 'Stop' })).toBeVisible();

    const garden = page.locator('neo-watering');
    await garden.getByRole('button', { name: 'Water Lawn' }).click();
    await garden.getByRole('button', { name: 'Stop watering Roses' }).click();
    await expect(last(page)).toHaveText('Garden: running = lawn');

    const feeder = page.locator('neo-dispenser');
    const less = feeder.getByRole('button', { name: 'Less' });
    await less.click();
    await expect(less).toBeDisabled();
    await feeder.getByRole('button', { name: 'Feed now' }).click();
    await expect(feeder.getByRole('button', { name: 'One moment' })).toBeDisabled();
    await expect(feeder.getByText('Fed just now, 12 g.')).toBeVisible();

    const network = page.locator('neo-network');
    await network.getByRole('switch', { name: 'Guest network' }).click();
    await expect(last(page)).toHaveText('Home network: guests = false');
    await network.getByRole('button', { name: 'Restart' }).click();
    await expect(network.getByRole('button', { name: 'Restarting' })).toBeDisabled();
    await expect(network.getByText('Online')).toBeVisible();
  });
});

test.describe('dashboard', () => {
  test.beforeEach(({ page }) => page.goto('/dashboard.html'));

  test('a chart tells its values by pointer and by keys', async ({ page }) => {
    const chart = page.locator('#use');
    const plot = chart.locator('.plot');
    await plot.hover({ position: { x: 20, y: 60 } });
    await expect(chart.locator('.tip')).toContainText('Mo');
    await expect(chart.locator('.tip')).toContainText('6.2 kWh');
    await page.mouse.move(0, 0);
    await expect(chart.locator('.tip')).toBeHidden();
    await plot.focus();
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowLeft');
    await expect(chart.locator('.tip')).toContainText('Sa');
    await page.keyboard.press('Escape');
    await expect(chart.locator('.tip')).toBeHidden();
  });

  test('the legend hides a series and keeps the colours', async ({ page }) => {
    const chart = page.locator('#use');
    await expect(chart.locator('.bar')).toHaveCount(21);
    const color = () => chart.locator('.bar').last().evaluate((bar) => getComputedStyle(bar).backgroundColor);
    const before = await color();
    await chart.getByRole('button', { name: 'Heating' }).click();
    await expect(chart.locator('.bar')).toHaveCount(14);
    expect(await color()).toBe(before);
    await chart.getByRole('button', { name: 'Hot water' }).click();
    await chart.getByRole('button', { name: 'Devices' }).click();
    await expect(chart.locator('.bar')).toHaveCount(7);
  });

  test('other data, layout and the table', async ({ page }) => {
    const chart = page.locator('#use');
    await page.getByRole('radio', { name: 'Month' }).click();
    await expect(chart.locator('.bar')).toHaveCount(90);
    await page.getByRole('radio', { name: 'Month' }).press('ArrowLeft');
    await expect(page.getByRole('radio', { name: 'Week' })).toBeChecked();
    await expect(chart.locator('.bar')).toHaveCount(21);
    await page.getByRole('button', { name: 'More about consumption' }).click();
    await page.getByRole('menuitem', { name: 'Side by side' }).click();
    // All three stand on the ground now, once they have moved there.
    await expect.poll(async () => new Set(await chart.locator('.bar').evaluateAll((bars) => bars.slice(0, 3).map((bar) => Math.round(bar.getBoundingClientRect().bottom)))).size).toBe(1);
    await page.getByRole('button', { name: 'Show numbers' }).click();
    await expect(chart.getByRole('cell', { name: '3.5 kWh' }).first()).toBeVisible();
  });

  test('a heatmap tells its values, a failed widget can retry', async ({ page }) => {
    const heat = page.locator('#heat');
    await expect(heat.getByRole('status')).toHaveText('Busiest from 18:00 to 20:00');
    await heat.locator('.cells').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await expect(heat.getByRole('status')).toHaveText(/^Tu, 0:00: 0\.\d+\skWh$/);
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.locator('#broken')).toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('#broken neo-stat')).toBeVisible();
  });
});

test.describe('calendar heatmap', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 18, 9, 41));
    await page.goto('/dashboard.html');
  });
  const read = (page: Page) => page.locator('#daily').getByRole('status');

  test('a day is read by keys, months and weekdays are named, today is ringed', async ({ page }) => {
    const daily = page.locator('#daily');
    await expect(read(page)).toHaveText(/^This week: \d\.\d kWh a day$/);
    // English weeks start on Sunday: 16 of them, up to Saturday 19 December, which is still to come.
    await expect(daily.locator('.month')).toHaveText(['Sep', 'Oct', 'Nov', 'Dec']);
    await expect(daily.locator('.weekday')).toHaveText(['Sun', 'Tue', 'Thu']);
    await expect(daily.locator('i[data-i]')).toHaveCount(112);
    await expect(daily.locator('i.future')).toHaveCount(1);
    await expect(daily.locator('i.today')).toHaveCount(1);
    await expect(daily.locator('.grid i.none')).toHaveCount(2);
    await expect(daily).toContainText('No reading');
    await daily.locator('.grid').focus();
    await page.keyboard.press('ArrowDown');
    await expect(read(page)).toHaveText(/^Fri, December 18: \d\.\d\skWh$/);
    await expect(daily.locator('.tip')).toHaveClass(/show/);
    await expect(daily.locator('.tip')).toContainText('Fri, December 18');
    await page.keyboard.press('ArrowLeft');
    await expect(read(page)).toHaveText(/^Fri, December 11: /);
    await page.keyboard.press('Home');
    await expect(read(page)).toHaveText(/^Sun, August 30: /);
    await daily.evaluate((element) => {
      const chosen: unknown[] = [];
      Object.assign(window, { chosen });
      element.addEventListener('change', (event) => chosen.push((event as CustomEvent).detail));
    });
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => (window as unknown as { chosen: unknown[] }).chosen)).toEqual([{ date: '2026-08-30', value: expect.any(Number) }]);
    await page.keyboard.press('Escape');
    await expect(read(page)).toHaveText(/^This week/);
    await expect(daily.locator('.tip')).not.toHaveClass(/show/);
  });

  test('pointing reads a day; scales, the table and small screens', async ({ page }) => {
    const daily = page.locator('#daily');
    await daily.locator('i[data-i="40"]').hover();
    await expect(read(page)).toHaveText('Fri, October 9: No reading');
    // Days still to come cannot be read.
    await daily.locator('i.future').hover();
    await expect(read(page)).toHaveText('Fri, October 9: No reading');
    await daily.evaluate((element) => { (element as HTMLElement & { scale: string }).scale = 'diverging'; });
    await expect(daily.locator('.scale')).toContainText('Below');
    await expect(daily.locator('.scale')).toContainText('Above');
    await daily.evaluate((element) => { (element as HTMLElement & { table: boolean }).table = true; });
    await expect(daily.getByRole('table')).toBeVisible();
    await expect(daily.getByRole('row')).toHaveCount(17);
    await expect(daily.getByRole('row').nth(1)).toContainText('Dec 13');
    // Narrower than its weeks, it scrolls and opens on the newest ones.
    const end = await page.evaluate(async () => {
      const small = document.createElement('neo-calendar-heat') as HTMLElement & { values: number[]; weeks: number };
      small.style.width = '150px';
      small.weeks = 16;
      small.values = Array.from({ length: 112 }, (_, i) => i % 9);
      document.body.append(small);
      await new Promise((done) => setTimeout(done, 200));
      const scroll = small.shadowRoot!.querySelector<HTMLElement>('.scroll')!;
      return [scroll.scrollWidth > scroll.clientWidth, Math.abs(scroll.scrollLeft + scroll.clientWidth - scroll.scrollWidth) < 2];
    });
    expect(end).toEqual([true, true]);
  });
});

test.describe('more of the home', () => {
  test.beforeEach(({ page }) => page.goto('/home.html'));
  const cover = (page: Page, kind: string) => page.locator(`neo-cover[kind=${kind}]`);
  const closed = async (page: Page, kind: string) => Number(await cover(page, kind).getByRole('slider').getAttribute('aria-valuenow'));

  test('every cover follows the finger its own way', async ({ page }) => {
    // Where the finger goes on the picture, and how far closed that is.
    for (const [kind, to, value] of [
      ['gate', [.8, .5], 80], ['window', [.6, .5], 50], ['shutter', [.75, .5], 50], ['curtain', [.9, .5], 20],
      ['awning', [.5, .51], 50], ['door', [.5, .3], 30], ['valve', [.5, .1], 100], ['valve', [.9, .5], 0],
    ] as [string, [number, number], number][]) {
      await drag(page, cover(page, kind).getByRole('slider'), [.3, .4], to);
      expect(Math.abs(await closed(page, kind) - value), `${kind} at ${to}`).toBeLessThanOrEqual(4);
    }
  });

  test('an awning rolls out, and its keys move what you see', async ({ page }) => {
    const awning = cover(page, 'awning');
    const view = awning.getByRole('slider');
    await expect(view).toHaveAttribute('aria-valuetext', '60% out');
    await view.press('ArrowDown');
    await expect(view).toHaveAttribute('aria-valuetext', '65% out');
    await awning.getByRole('button', { name: 'Roll in' }).click();
    await expect(view).toHaveAttribute('aria-valuetext', 'Rolled in');
    await expect(last(page)).toHaveText('Terrace awning: closed = 100');
    await awning.getByRole('button', { name: 'Roll out' }).click();
    await expect(view).toHaveAttribute('aria-valuetext', 'Fully out');
  });

  test('a remote sends its keys, and repeats while held', async ({ page }) => {
    const remote = page.locator('#remote');
    await remote.evaluate((element) => {
      const pressed: string[] = [];
      Object.assign(window, { pressed });
      element.addEventListener('neo-press', (event) => pressed.push((event as CustomEvent<{ value: string }>).detail.value));
    });
    const pressed = () => page.evaluate(() => (window as unknown as { pressed: string[] }).pressed.splice(0));
    for (const name of ['Up', 'Left', 'OK', 'Right', 'Down', 'Back', 'Home', 'Menu', 'Louder', 'Next channel']) await remote.getByRole('button', { name, exact: true }).click();
    await remote.getByRole('button', { name: 'OK' }).press('Enter');
    expect(await pressed()).toEqual(['up', 'left', 'ok', 'right', 'down', 'back', 'home', 'menu', 'louder', 'channel-up', 'ok']);
    await remote.getByRole('button', { name: 'Quieter' }).click({ delay: 1000 });
    const held = await pressed();
    expect(held.length).toBeGreaterThanOrEqual(2);
    expect(new Set(held)).toEqual(new Set(['quieter']));
    await page.waitForTimeout(400);
    expect(await pressed()).toEqual([]);
    // The middle has no use for being held.
    await remote.getByRole('button', { name: 'OK' }).click({ delay: 700 });
    expect(await pressed()).toEqual(['ok']);
  });

  test('a remote: mute, source, and off leaves only power', async ({ page }) => {
    const remote = page.locator('#remote');
    await remote.getByRole('button', { name: 'Mute' }).click();
    await expect(remote.getByRole('button', { name: 'Mute' })).toHaveAttribute('aria-pressed', 'true');
    await remote.getByRole('button', { name: 'Source Live TV' }).click();
    await page.getByRole('menuitem', { name: 'Game console' }).click();
    await expect(last(page)).toHaveText('Living room TV: source = hdmi1');
    const power = remote.getByRole('button', { name: 'Power' });
    await power.click();
    await expect(power).toHaveAttribute('aria-pressed', 'false');
    await expect(remote.getByRole('button', { name: 'OK' })).toBeDisabled();
    await power.click();
    await expect(remote.getByRole('button', { name: 'OK' })).toBeEnabled();
  });

  test('a speaker shows its cover, or its icon when that fails', async ({ page }) => {
    const media = page.locator('neo-media').first();
    await expect(media.locator('img')).toBeVisible();
    await media.getByRole('button', { name: 'Mute' }).click();
    await expect(media).toHaveAttribute('muted');
    const good = await media.evaluate((element) => {
      const it = element as HTMLElement & { picture: string };
      const { picture } = it;
      it.picture = 'data:image/png;base64,AAAA';
      return picture;
    });
    await expect(media.locator('img')).toHaveCount(0);
    await expect(media.locator('.cover neo-icon')).toBeVisible();
    await media.evaluate((element, picture) => { (element as HTMLElement & { picture: string }).picture = picture; }, good);
    await expect(media.locator('img')).toBeVisible();
  });

  test('fridge, boiler, kettle and microwave know their usual range', async ({ page }) => {
    const fridge = page.locator('neo-thermostat[kind=fridge]');
    const dial = fridge.getByRole('slider');
    await expect(fridge).toContainText('Cool to');
    await expect(fridge.getByRole('radio')).toHaveCount(0);
    await dial.press('End');
    await expect(dial).toHaveAttribute('aria-valuetext', '8°, 5° now');
    await expect(fridge.getByRole('button', { name: 'Warmer' })).toBeDisabled();
    // Your own range wins.
    await fridge.evaluate((element) => element.setAttribute('max', '12'));
    await dial.press('End');
    await expect(dial).toHaveAttribute('aria-valuenow', '12');
    await expect(page.locator('neo-thermostat[kind=boiler]').getByRole('slider')).toHaveAttribute('aria-valuemax', '65');
    const kettle = page.locator('neo-cooker[kind=kettle]');
    await kettle.getByRole('button', { name: 'Warmer' }).click();
    await expect(kettle.getByRole('button', { name: 'Warmer' })).toBeDisabled();
    await kettle.getByRole('button', { name: 'Heat up' }).click();
    await expect(last(page)).toHaveText('Kettle: running = true');
    const microwave = page.locator('neo-cooker[kind=microwave]');
    await microwave.getByRole('button', { name: 'More', exact: true }).click();
    await expect(microwave.locator('b').first()).toHaveText(/700\sW/);
  });
});

test.describe('dashboard tools', () => {
  test.beforeEach(({ page }) => page.goto('/dashboard.html'));

  /** The widgets in the order people see them. */
  const order = (page: Page) => page.locator('#board').evaluate((board) => [...board.shadowRoot!.querySelectorAll<HTMLElement>('.cell')].map((cell) => cell.dataset['key']!));
  const watch = (page: Page, id: string) => page.locator(`#${id}`).evaluate((element) => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    for (const type of ['input', 'change']) element.addEventListener(type, () => seen.push(type));
  });
  const seen = (page: Page) => page.evaluate(() => (window as unknown as { seen: string[] }).seen);

  test('a time span is chosen by two taps', async ({ page }) => {
    await watch(page, 'dates');
    const dates = page.locator('#dates');
    const button = dates.getByRole('button', { name: 'December 9 – 15' });
    await button.click();
    await expect(dates.getByRole('button', { name: 'Wednesday, December 9, 2026' })).toBeFocused();
    await expect(dates.locator('[aria-selected=true]')).toHaveCount(7);
    await dates.getByRole('button', { name: 'Previous month' }).click();
    await expect(dates.getByText('November 2026')).toBeVisible();
    // Backwards is fine too.
    await dates.getByRole('button', { name: /November 20, / }).click();
    await dates.getByRole('button', { name: /November 3, / }).click();
    const after = dates.getByRole('button', { name: 'November 3 – 20' });
    await expect(after).toBeFocused();
    await expect(dates.getByRole('dialog')).toBeHidden();
    expect(await seen(page)).toEqual(['input', 'change']);
    await after.click();
    await after.click();
    await expect(dates.getByRole('dialog')).toBeHidden();
  });

  test('the calendar works with keys and keeps to its limits', async ({ page }) => {
    const dates = page.locator('#dates');
    await dates.getByRole('button').first().press('Enter');
    await expect(dates.getByRole('button', { name: /December 9, / })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.keyboard.press('End');
    await expect(dates.getByRole('button', { name: /December 19, / })).toBeFocused();
    await expect(dates.locator('[aria-selected=true]')).toHaveCount(4);
    await page.keyboard.press('PageDown');
    await expect(dates.getByText('December 2026')).toBeVisible();
    await expect(dates.getByRole('button', { name: 'Next month' })).toBeDisabled();
    await page.keyboard.press('Space');
    await expect(dates.getByRole('button', { name: 'December 16 – 19' })).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('PageUp');
    await page.keyboard.press('Escape');
    await expect(dates.getByRole('dialog')).toBeHidden();
    await expect(dates).toHaveJSProperty('start', '2026-12-16');
  });

  test('the week starts as it does in the language of the page', async ({ page }) => {
    await page.evaluate(() => { document.documentElement.lang = 'de'; });
    const dates = page.locator('#dates');
    await dates.evaluate((element) => { (element as HTMLElement & { start: string }).start = '2026-12-07'; });
    await dates.getByRole('button', { name: /7\.\s?–\s?15\. Dezember/ }).click();
    await expect(dates.getByRole('columnheader').first()).toHaveText(/^Mo/);
  });

  test('filters are removed, added and cleared', async ({ page }) => {
    await watch(page, 'filters');
    const bar = page.locator('#filters');
    await bar.getByRole('button', { name: 'Remove Room: Kitchen' }).click();
    await expect(bar.getByRole('button', { name: 'Remove Status: Offline' })).toBeFocused();
    await bar.getByRole('button', { name: 'Filter', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Floor: Upstairs' }).click();
    await expect(bar).toHaveJSProperty('active', ['offline', 'upstairs']);
    await bar.getByRole('button', { name: 'Clear all' }).click();
    await expect(bar).toHaveJSProperty('active', []);
    await expect(bar.getByRole('button', { name: 'Filter', exact: true })).toBeFocused();
    expect(await seen(page)).toEqual(['input', 'change', 'input', 'change', 'input', 'change']);
  });

  test('a scatter plot finds the nearest dot', async ({ page }) => {
    const chart = page.locator('#weather');
    await chart.scrollIntoViewIfNeeded();
    const dot = (await chart.locator('.dot').nth(4).boundingBox())!;
    await page.mouse.move(dot.x + dot.width / 2 + 1, dot.y + dot.height / 2);
    await expect(chart.locator('.tip')).toContainText('December');
    await expect(chart.locator('.dot').nth(4)).toHaveClass(/on/);
    await chart.locator('.plot').focus();
    await page.keyboard.press('End');
    await expect(chart.locator('.dot').last()).toHaveClass(/on/);
    await chart.evaluate((element) => { (element as HTMLElement & { table: boolean }).table = true; });
    await expect(chart.getByRole('row')).toHaveCount(32);
  });

  test('a treemap fills its box with matching areas', async ({ page }) => {
    const map = page.locator('neo-treemap');
    await expect(map.getByRole('listitem')).toHaveCount(4);
    const areas = await map.getByRole('listitem').evaluateAll((tiles) => tiles.map((tile) => tile.getBoundingClientRect()).map((box) => box.width * box.height));
    const all = areas.reduce((a, b) => a + b, 0);
    [26.5, 9.8, 5, 3.5].forEach((value, i) => expect(areas[i]! / all).toBeCloseTo(value / 44.8, 2));
  });

  test('the log follows until someone scrolls, then keeps the place', async ({ page }) => {
    const log = page.locator('#log');
    const list = log.getByRole('log');
    await list.scrollIntoViewIfNeeded();
    await list.evaluate((element) => { element.scrollTop = 120; });
    await expect(log.getByRole('switch', { name: 'Follow live' })).not.toBeChecked();
    const before = await list.evaluate((element) => element.scrollTop);
    const add = () => log.evaluate((element) => {
      const it = element as HTMLElement & { entries: object[] };
      it.entries = [{ time: '09:00:00', text: 'Something new' }, ...it.entries];
    });
    await add();
    await expect(log.getByText('Something new')).toBeAttached();
    expect(await list.evaluate((element) => element.scrollTop)).toBeGreaterThan(before + 20);
    await log.getByRole('switch').click();
    await expect.poll(() => list.evaluate((element) => element.scrollTop)).toBe(0);
  });

  test('what needs attention can be settled', async ({ page }) => {
    const list = page.locator('#alerts');
    await list.getByRole('button', { name: 'Pause heating' }).click();
    await expect(list.getByRole('listitem')).toHaveCount(1);
    await list.getByRole('button', { name: 'Remind me tonight' }).click();
    await expect(list.getByText('Nothing needs you right now')).toBeVisible();
  });

  test('widgets are moved by dragging', async ({ page }) => {
    await page.getByRole('button', { name: 'Edit layout' }).click();
    await watch(page, 'board');
    const handle = async (name: string) => (await page.getByRole('button', { name: `Move ${name}`, exact: true }).boundingBox())!;
    /** Waits for the tools to slide in, and for widgets to glide home. Two equal positions would not prove it: Firefox may skip frames. */
    const still = () => page.locator('#board').evaluate(async (board) => {
      const moving = () => [...board.shadowRoot!.querySelectorAll('.cell')].flatMap((cell) => cell.getAnimations({ subtree: true }));
      while (moving().length) await Promise.allSettled(moving().map((one) => one.finished));
    });
    await still();
    const grab = async () => {
      const [from, to] = [await handle('Energy'), await handle('Indoor temperature')];
      await page.mouse.move(from.x + 24, from.y + 24);
      await page.mouse.down();
      await page.mouse.move(to.x + 24, to.y + 20, { steps: 10 });
    };
    await grab();
    expect((await order(page)).slice(0, 4)).toEqual(['cost', 'indoor', 'energy', 'goal']);
    // Down into a taller row and back: the handle stays under the pointer.
    const start = await handle('Energy');
    await page.mouse.move(start.x + 24, start.y + 124, { steps: 5 });
    const now = await handle('Energy');
    expect(Math.abs(now.y - start.y - 100)).toBeLessThan(2);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    expect((await order(page)).slice(0, 4)).toEqual(['energy', 'cost', 'indoor', 'goal']);
    expect(await seen(page)).not.toContain('change');
    // Gliding back must be over, or the handles are somewhere else.
    await still();
    await grab();
    await page.mouse.up();
    expect((await order(page)).slice(0, 4)).toEqual(['cost', 'indoor', 'energy', 'goal']);
    expect((await seen(page)).filter((type) => type === 'change')).toHaveLength(1);
    expect(await page.locator('#board').evaluate((board) => (board as HTMLElement & { layout: { key: string }[] }).layout[0]!.key)).toBe('cost');
  });

  test('widgets are moved and resized with keys, and do nothing else meanwhile', async ({ page }) => {
    const board = page.locator('#board');
    await page.getByRole('button', { name: 'Edit layout' }).click();
    const move = board.getByRole('button', { name: 'Move Energy', exact: true });
    await move.focus();
    await page.keyboard.press('ArrowRight');
    await expect(move).toBeFocused();
    await expect(board.getByText('Energy, place 2 of 19')).toBeAttached();
    await page.keyboard.press('ArrowRight');
    expect((await order(page)).slice(0, 3)).toEqual(['cost', 'indoor', 'energy']);
    const width = () => board.locator('[data-key=energy].cell').evaluate((cell) => (cell as HTMLElement).offsetWidth);
    const before = await width();
    await board.getByRole('button', { name: 'Make Energy wider' }).click();
    await expect.poll(width).toBeGreaterThan(before);
    const takesFocus = () => page.locator('neo-button[aria-label="More about consumption"]').evaluate((button: HTMLElement) => { button.focus(); return document.activeElement === button; });
    expect(await takesFocus()).toBe(false);
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(move).toHaveCount(0);
    expect(await takesFocus()).toBe(true);
  });

  test('the board takes widgets that come and go', async ({ page }) => {
    const board = page.locator('#board');
    await board.evaluate((element) => {
      element.querySelector('[data-key=cost]')!.remove();
      element.insertAdjacentHTML('afterbegin', '<neo-widget data-key="new" heading="New one"></neo-widget>');
    });
    await expect(page.getByText('New one')).toBeVisible();
    expect(await order(page)).toHaveLength(19);
    expect((await order(page)).slice(0, 2)).toEqual(['new', 'energy']);
    await board.evaluate((element) => { (element as HTMLElement & { layout: object[] }).layout = [{ key: 'gone', span: 4 }, { key: 'goal', span: 6 }]; });
    await expect.poll(async () => (await order(page)).slice(0, 2)).toEqual(['goal', 'new']);
  });
});

test('numbers follow the language of the page, words can be changed', async ({ page }) => {
  await page.goto('/dashboard.html');
  await page.evaluate(() => {
    document.documentElement.lang = 'de';
    const fresh = document.createElement('neo-slider');
    Object.assign(fresh, { label: 'Helligkeit', unit: '%', value: 70 });
    document.querySelector('main')!.prepend(fresh);
  });
  await expect(page.getByRole('slider', { name: 'Helligkeit' })).toHaveAttribute('aria-valuetext', /^70\s%$/);
});

test('slider and choice take part in forms', async ({ page }) => {
  await page.goto('/home.html');
  const read = () => page.evaluate(() => Object.fromEntries(new FormData(document.querySelector('form')!)));
  await page.evaluate(() => {
    document.querySelector('main')!.insertAdjacentHTML('afterbegin', `<form><fieldset>
      <neo-slider name="level" label="Level" min="10" max="20" step="2.5" value="15"></neo-slider>
      <neo-segmented name="size" label="Size" value="m" options='["s","m","l"]'></neo-segmented></fieldset></form>`);
  });
  const form = page.locator('form');
  expect(await read()).toEqual({ level: '15', size: 'm' });
  await form.getByRole('slider').press('ArrowUp');
  await form.getByRole('radio', { name: 'l', exact: true }).click();
  expect(await read()).toEqual({ level: '17.5', size: 'l' });
  await form.evaluate((element: HTMLFormElement) => element.reset());
  expect(await read()).toEqual({ level: '15', size: 'm' });
  await page.locator('fieldset').evaluate((element: HTMLFieldSetElement) => { element.disabled = true; });
  expect(await read()).toEqual({});
  await expect(form.getByRole('radio', { name: 's', exact: true })).toBeDisabled();
});

for (const name of ['dashboard', 'home']) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${name} is accessible and fits a phone, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(`/${name}.html`);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => `${node.target} ${node.failureSummary?.split('\n')[1]}`).join(' | ')}`)).toEqual([]);
      await page.setViewportSize({ width: 320, height: 700 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
  }
}
