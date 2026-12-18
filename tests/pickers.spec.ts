import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.clock.setFixedTime(new Date(2026, 11, 17, 9, 41));
  await page.goto('/pickers.html');
});
test.afterEach(() => expect(errors).toEqual([]));

const send = (page: Page) => page.getByRole('button', { name: 'Save' }).click();
const value = (page: Page, selector: string) => page.locator(selector).evaluate((element) => (element as HTMLElement & { value: unknown }).value);
const watch = (page: Page, selector: string) => page.locator(selector).evaluate((element) => {
  const seen: string[] = [];
  Object.assign(window, { seen });
  for (const type of ['input', 'change']) element.addEventListener(type, () => seen.push(type));
});
const seen = (page: Page) => page.evaluate(() => (window as unknown as { seen: string[] }).seen);

/** WebKit for Windows has no such fields and shows plain text. Safari has them. */
const knows = (page: Page, type: string) => page.evaluate((one) => Object.assign(document.createElement('input'), { type: one }).type === one, type);

test('every picker takes part in the form, and goes back on reset', async ({ page }) => {
  await send(page);
  const first = { day: '2026-12-17', wake: '06:30', lamp: '#DDA33C', allowed: '18,23.5', stars: '4', clock: '06:30', mixer: '#3C8CDD', calendar: '2026-12-19' };
  await expect(page.locator('#out')).toContainText('{');
  const sent = async () => JSON.parse((await page.locator('#out').textContent())!);
  expect(await sent()).toEqual(first);
  await page.locator('neo-rating[name=stars]').getByRole('radio', { name: '2 of 5' }).click();
  await page.locator('#calendar').getByRole('button', { name: /December 24/ }).click();
  await send(page);
  await expect.poll(sent).toEqual({ ...first, stars: '2', calendar: '2026-12-24' });
  await page.getByRole('button', { name: 'Reset' }).click();
  await send(page);
  await expect.poll(sent).toEqual(first);
});

test('a day is chosen on glass, or typed', async ({ page }) => {
  const day = page.locator('neo-date-picker[name=day]');
  await watch(page, 'neo-date-picker[name=day]');
  const opener = day.getByRole('button', { name: 'Choose a day' });
  await opener.click();
  await expect(day.getByRole('button', { name: 'Thursday, December 17, 2026' })).toBeFocused();
  // Before the first day that is allowed.
  await expect(day.getByRole('button', { name: /December 6, / })).toBeDisabled();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  expect(await value(page, 'neo-date-picker[name=day]')).toBe('2026-12-24');
  await expect(day.getByRole('dialog')).toBeHidden();
  await expect(opener).toBeFocused();
  expect(await seen(page)).toEqual(['input', 'change']);
  // A second press on the button closes it, and so does Escape.
  await opener.click();
  await expect(day.getByRole('dialog')).toBeVisible();
  await opener.click();
  await expect(day.getByRole('dialog')).toBeHidden();
  await opener.click();
  await page.keyboard.press('Escape');
  await expect(day.getByRole('dialog')).toBeHidden();
  // Typed, and out of bounds.
  const input = day.locator('input');
  if (!await knows(page, 'date')) return;
  await input.fill('2027-05-01');
  await input.blur();
  await expect(day).toContainText('Choose a day until the end of February');
  await send(page);
  await expect(page.locator('#out')).toHaveText('not sent');
});

test('the cards of the clock: keys, digits, dragging and buttons', async ({ page }) => {
  const clock = page.locator('#clock');
  const hour = clock.getByRole('spinbutton', { name: 'Hour' });
  const minute = clock.getByRole('spinbutton', { name: 'Minute' });
  await watch(page, '#clock');
  await hour.focus();
  await page.keyboard.press('ArrowUp');
  await expect(hour).toHaveAttribute('aria-valuenow', '7');
  expect(await seen(page)).toEqual(['input', 'change']);
  await page.keyboard.type('22');
  await expect(hour).toHaveAttribute('aria-valuenow', '22');
  await minute.focus();
  await page.keyboard.press('PageDown');
  await expect(minute).toHaveAttribute('aria-valuenow', '20');
  // Past the hour it starts again, and leaves the hour alone.
  await page.keyboard.type('59');
  await page.keyboard.press('ArrowUp');
  expect(await value(page, '#clock')).toBe('22:00');
  // Three cards up.
  const box = (await minute.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + 90);
  await page.mouse.down();
  await page.mouse.move(box.x + 40, box.y + 28, { steps: 6 });
  await page.mouse.up();
  expect(await value(page, '#clock')).toBe('22:03');
  // A press is one, holding runs.
  const more = clock.getByRole('button', { name: 'Hour back' });
  await more.click();
  expect(await value(page, '#clock')).toBe('21:03');
  await more.focus();
  await page.keyboard.press('Enter');
  expect(await value(page, '#clock')).toBe('20:03');
  await watch(page, '#clock');
  const place = (await more.boundingBox())!;
  await page.mouse.move(place.x + 20, place.y + 20);
  await page.mouse.down();
  await expect.poll(async () => (await seen(page)).length).toBeGreaterThan(4);
  expect(await seen(page)).not.toContain('change');
  await page.mouse.up();
  const after = await seen(page);
  expect(after.filter((type) => type === 'change')).toHaveLength(1);
  await page.waitForTimeout(300);
  expect(await seen(page)).toEqual(after);
});

test('the clock runs to now, card by card', async ({ page }) => {
  await page.locator('#clock').getByRole('button', { name: 'Set to now' }).click();
  await expect.poll(() => value(page, '#clock')).toBe('09:41');
  await expect(page.locator('#clock').getByRole('spinbutton', { name: 'Minute' })).toHaveAttribute('aria-valuetext', '41');
  // The field keeps to its steps.
  const wake = page.locator('neo-time-picker[name=wake]');
  await wake.getByRole('button', { name: 'Choose a time' }).click();
  await expect(wake.getByRole('spinbutton', { name: 'Hour' })).toBeFocused();
  await wake.getByRole('button', { name: 'Minute forward' }).click();
  expect(await value(page, 'neo-time-picker[name=wake]')).toBe('06:35');
  await page.keyboard.press('Escape');
  await expect(wake.getByRole('dialog')).toBeHidden();
  if (!await knows(page, 'time')) return;
  await wake.locator('input').fill('07:02');
  await wake.locator('input').blur();
  await expect(wake).not.toContainText('In steps of five minutes');
});

test('the cards only fall forward, so going back runs round', async ({ page }) => {
  const clock = page.locator('#clock');
  await clock.getByRole('button', { name: 'Set to now' }).click();
  await expect(clock.locator('.card.m .half.top:not(.falls) b')).toHaveText('41');
  const minute = clock.getByRole('spinbutton', { name: 'Minute' });
  await minute.evaluate((card) => {
    const seen: string[] = [];
    (window as unknown as { seen: string[] }).seen = seen;
    const face = card.querySelector('.half.top:not(.falls) b')!;
    new MutationObserver(() => seen.push(face.textContent!)).observe(face, { characterData: true, childList: true, subtree: true });
  });
  await minute.press('ArrowDown');
  expect(await value(page, '#clock')).toBe('09:40');
  await expect(minute).toHaveAttribute('aria-valuetext', '40');
  await expect(clock.locator('.card.m .half.top:not(.falls) b')).toHaveText('40', { timeout: 3000 });
  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen.map(Number));
  expect(seen.length).toBeGreaterThan(5);
  expect(seen.length).toBeLessThanOrEqual(20);
  expect(seen.at(-1)).toBe(40);
  // Up past 59 it goes round once, and never back.
  expect([41, ...seen].filter((at, i, all) => i && at < all[i - 1]!)).toHaveLength(1);
});

test('a colour is mixed, taken or typed', async ({ page }) => {
  const mixer = page.locator('#mixer');
  await mixer.getByRole('button', { name: 'Green' }).click();
  expect(await value(page, '#mixer')).toBe('#3CDD72');
  await expect(mixer.getByRole('slider', { name: 'Hue' })).toHaveAttribute('aria-valuenow', '140');
  // Grey keeps the hue for later.
  const strength = mixer.getByRole('slider', { name: 'Strength' });
  await strength.press('Home');
  expect(await value(page, '#mixer')).toBe('#8C8C8C');
  await expect(mixer.getByRole('slider', { name: 'Hue' })).toHaveAttribute('aria-valuenow', '140');
  await strength.press('End');
  expect(await value(page, '#mixer')).toBe('#1AFF66');
  const lamp = page.locator('neo-color-picker[name=lamp]');
  await lamp.locator('input').fill('#3c8cdd');
  await lamp.getByRole('button', { name: 'Choose a colour' }).click();
  await expect(lamp.getByRole('slider', { name: 'Hue' })).toBeFocused();
  await expect(lamp.getByRole('slider', { name: 'Hue' })).toHaveAttribute('aria-valuenow', '210');
  await expect(lamp.getByRole('button', { name: 'Blue' })).toHaveAttribute('aria-pressed', 'true');
});

test('a range has two ends that cannot pass each other', async ({ page }) => {
  const range = page.locator('neo-range');
  await expect(range).toContainText('18.0° to 23.5°');
  await range.scrollIntoViewIfNeeded();
  await watch(page, 'neo-range');
  const low = range.getByRole('slider', { name: 'Lowest' });
  const high = range.getByRole('slider', { name: 'Highest' });
  const at = async (which: typeof low) => { const box = (await which.boundingBox())!; return [box.x + box.width / 2, box.y + box.height / 2] as const; };
  const [x, y] = await at(high);
  await page.mouse.move(...await at(low));
  await page.mouse.down();
  await page.mouse.move(x + 60, y, { steps: 10 });
  await page.mouse.up();
  await expect(range).toContainText('23.5° to 23.5°');
  expect((await seen(page)).filter((type) => type === 'change')).toHaveLength(1);
  // On top of each other, dragging to the right takes the upper one.
  await page.mouse.move(...await at(low));
  await page.mouse.down();
  await page.mouse.move(x + 60, y, { steps: 10 });
  await page.mouse.up();
  await expect(low).toHaveAttribute('aria-valuenow', '23.5');
  expect(Number(await high.getAttribute('aria-valuenow'))).toBeGreaterThan(25);
  await high.press('End');
  await low.press('Home');
  await expect(range).toContainText('10.0° to 30.0°');
});

test('stars: tapped, taken back, moved by keys', async ({ page }) => {
  const stars = page.locator('neo-rating[name=stars]');
  await stars.getByRole('radio', { name: '2 of 5' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(stars.getByRole('radio', { name: '3 of 5' })).toBeChecked();
  await expect(stars.getByRole('radio', { name: '3 of 5' })).toBeFocused();
  await stars.getByRole('radio', { name: '3 of 5' }).click();
  expect(await value(page, 'neo-rating[name=stars]')).toBe(0);
  await expect(page.getByRole('img', { name: 'Average, 4.3 of 5' })).toBeVisible();
});

for (const theme of ['light', 'dark']) {
  test(`the pickers are accessible and fit a phone, ${theme}`, async ({ page }) => {
    if (theme === 'dark') await page.getByRole('switch', { name: 'Dark theme' }).click();
    await page.waitForTimeout(400);
    const check = async () => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => `${node.target} ${node.failureSummary?.split('\n')[1]}`).join(' | ')}`)).toEqual([]);
    };
    await check();
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    for (const [tag, name] of [['date', 'Choose a day'], ['time', 'Choose a time'], ['color', 'Choose a colour']] as const) {
      const picker = page.locator(`neo-${tag}-picker:not([inline], [disabled])`);
      await picker.getByRole('button', { name }).click();
      const panel = picker.getByRole('dialog');
      await expect(panel).toHaveCSS('opacity', '1');
      const box = (await panel.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      expect(await panel.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
      await check();
      await page.keyboard.press('Escape');
      await expect(panel).toBeHidden();
    }
  });
}
