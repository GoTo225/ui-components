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
    const media = page.locator('neo-media');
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
