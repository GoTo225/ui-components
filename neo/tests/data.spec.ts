import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

// Data display: table, tree, list, timeline, order list, pick list.

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/data.html');
});
test.afterEach(() => expect(errors).toEqual([]));

const last = (page: Page) => page.locator('#last');
const names = (table: Locator) => table.getByRole('rowheader').allTextContents();
const order = (list: Locator) => list.getByRole('option').evaluateAll((options) => options.map((one) => one.querySelector('.words')!.textContent));

test('the table sorts by a heading, both ways', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Heating devices' });
  expect(await names(table)).toEqual(['Bathroom radiator', 'Bedroom radiator', 'Hall thermostat', 'Kitchen sensor', 'Study radiator']);
  await expect(table.getByRole('columnheader', { name: 'Device' })).toHaveAttribute('aria-sort', 'ascending');
  await table.getByRole('button', { name: 'Battery' }).click();
  await expect(last(page)).toHaveText('Table: by battery, ascending');
  expect(await names(table)).toEqual(['Study radiator', 'Bedroom radiator', 'Kitchen sensor', 'Bathroom radiator', 'Hall thermostat']);
  await expect(table.getByRole('columnheader', { name: 'Device' })).not.toHaveAttribute('aria-sort');
  await table.getByRole('button', { name: 'Battery' }).click();
  await expect(table.getByRole('columnheader', { name: 'Battery' })).toHaveAttribute('aria-sort', 'descending');
  expect((await names(table))[0]).toBe('Hall thermostat');
  await expect(table.getByRole('row').nth(1)).toContainText('82 %');
});

test('the table keeps its order when the sort is cancelled, as for a server', async ({ page }) => {
  await page.evaluate(() => document.querySelector('neo-table')!.addEventListener('neo-sort', (event) => event.preventDefault()));
  const table = page.getByRole('table', { name: 'Heating devices' });
  await table.getByRole('button', { name: 'Room' }).click();
  await expect(table.getByRole('columnheader', { name: 'Device' })).toHaveAttribute('aria-sort', 'ascending');
  expect((await names(table))[0]).toBe('Bathroom radiator');
});

test('rows of the table are selected one by one or all at once', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Heating devices' });
  const all = table.getByRole('checkbox', { name: 'Select all' });
  await all.check();
  await expect(last(page)).toHaveText('Table: 5 selected');
  await table.getByRole('checkbox', { name: 'Select Study radiator' }).uncheck();
  await expect(last(page)).toHaveText('Table: 4 selected');
  expect(await all.evaluate((box: HTMLInputElement) => box.indeterminate)).toBe(true);
  await all.click();
  await expect(table.getByRole('checkbox', { name: 'Select Study radiator' })).toBeChecked();
  await all.click();
  await expect(last(page)).toHaveText('Table: 0 selected');
  await expect(table.getByRole('checkbox', { name: 'Select Hall thermostat' })).not.toBeChecked();
});

test('on a phone each row of the table is a card, with the sort buttons above', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const table = page.getByRole('table', { name: 'Heating devices' });
  await expect(table.getByRole('columnheader', { name: 'Status' })).toHaveCount(1);
  for (const name of ['Device', 'Room', 'Battery']) {
    const box = (await table.getByRole('button', { name }).boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  }
  const card = table.getByRole('row').filter({ hasText: 'Study radiator' });
  await expect(card.getByRole('cell', { name: 'Room Study' })).toBeVisible();
  const name = (await card.getByRole('rowheader').boundingBox())!;
  const room = (await card.getByRole('cell', { name: 'Room Study' }).boundingBox())!;
  expect(room.y).toBeGreaterThan(name.y + name.height - 1);
  await table.getByRole('button', { name: 'Battery' }).click();
  expect((await names(table))[0]).toBe('Study radiator');
});

test('the tree folds open and shut, by press and with the arrow keys', async ({ page }) => {
  const tree = page.getByRole('tree', { name: 'House' });
  const sensor = tree.getByRole('treeitem', { name: 'Sensor' });
  const kitchen = tree.getByRole('treeitem', { name: 'Kitchen' });
  await expect(sensor).toHaveAttribute('aria-selected', 'true');
  await expect(kitchen).toHaveAttribute('aria-expanded', 'true');
  await expect(tree.getByRole('treeitem', { name: 'Thermostat' })).toBeHidden();

  await tree.getByRole('treeitem', { name: 'Hall' }).click();
  await expect(last(page)).toHaveText('Tree: hall');
  await expect(tree.getByRole('treeitem', { name: 'Thermostat' })).toBeVisible();

  await sensor.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(kitchen).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(kitchen).toHaveAttribute('aria-expanded', 'false');
  await expect(sensor).toBeHidden();
  await expect(last(page)).toHaveText('Tree: kitchen closed');
  await page.keyboard.press('ArrowRight');
  await expect(sensor).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(sensor).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(tree.getByRole('treeitem', { name: 'Kettle' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(last(page)).toHaveText('Tree: kettle');
  await page.keyboard.press('End');
  await expect(tree.getByRole('treeitem', { name: 'Garden' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(last(page)).toHaveText('Tree: kettle');

  // Closing a group with the keys inside it takes them to the group.
  await tree.getByRole('treeitem', { name: 'Kettle' }).focus();
  await kitchen.locator('.fold').click();
  await expect(kitchen).toBeFocused();
});

test('a row of an actionable list is pressed', async ({ page }) => {
  const list = page.getByRole('list', { name: 'Rooms' });
  await expect(list.getByRole('listitem')).toHaveCount(4);
  await list.getByRole('button', { name: /^Study/ }).click();
  await expect(last(page)).toHaveText('List: study');
  await list.getByRole('button', { name: /^Bathroom/ }).focus();
  await page.keyboard.press('Enter');
  await expect(last(page)).toHaveText('List: bath');
});

test('the timeline says what is now, what is to come and what went wrong', async ({ page }) => {
  const day = page.getByRole('list', { name: 'Heating today' });
  await expect(day.getByRole('listitem')).toHaveCount(5);
  await expect(day.getByRole('listitem').nth(2)).toContainText('Study radiator offline');
  await expect(day.getByRole('listitem').nth(2).locator('.sr')).toHaveText(', Problem');
  await expect(day.getByRole('listitem').nth(3).locator('.sr')).toHaveText(', Coming');
  await expect(day.locator('time').first()).toHaveAttribute('datetime', '2026-12-22T06:30');
  const devices = page.getByRole('list', { name: 'Devices today' });
  await expect(devices.locator('[aria-current=true]')).toContainText('Washing machine running');
});

test('the order list moves an entry with its buttons and with Alt and the arrows', async ({ page }) => {
  const list = page.getByRole('listbox', { name: 'Warm-up order' });
  const up = page.getByRole('button', { name: 'Move up' });
  await expect(up).toBeDisabled();
  await list.getByRole('option', { name: 'Kitchen' }).click();
  await up.click();
  expect(await order(list)).toEqual(['Kitchen', 'Bathroom', 'Living room', 'Study']);
  await expect(last(page)).toHaveText('Order: Kitchen, Bathroom, Living room, Study');
  await expect(page.locator('neo-order-list [role=status]')).toHaveText('Kitchen, position 1 of 4');
  await expect(up).toBeDisabled();
  await expect(list.getByRole('option', { name: 'Kitchen' })).toBeFocused();

  await page.keyboard.press('ArrowDown');
  await expect(list.getByRole('option', { name: 'Bathroom' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Alt+ArrowDown');
  await page.keyboard.press('Alt+ArrowDown');
  expect(await order(list)).toEqual(['Kitchen', 'Living room', 'Study', 'Bathroom']);
  await expect(list.getByRole('option', { name: 'Bathroom' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Move down' })).toBeDisabled();
});

test('an entry of the order list is dragged by its grip', async ({ page }) => {
  const list = page.getByRole('listbox', { name: 'Warm-up order' });
  const grip = (name: string) => list.getByRole('option', { name }).locator('.grip');
  await list.scrollIntoViewIfNeeded();
  const from = (await grip('Bathroom').boundingBox())!;
  const to = (await grip('Living room').boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2 + (to.y - from.y) * i / 6);
  await page.mouse.up();
  expect(await order(list)).toEqual(['Kitchen', 'Living room', 'Bathroom', 'Study']);
  await expect(list.getByRole('option', { name: 'Bathroom' })).toHaveAttribute('aria-selected', 'true');
});

test('the pick list sends entries across, one by one or all', async ({ page }) => {
  const picks = page.locator('neo-pick-list');
  await picks.getByRole('button', { name: 'Add Cameras to Home screen' }).click();
  await expect(last(page)).toHaveText('Pick list: lights, heating, cameras');
  await expect(picks.getByRole('status')).toHaveText('Cameras added to Home screen');
  await expect(picks.getByRole('button', { name: 'Add Locks to Home screen' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(picks.getByRole('button', { name: 'Add Energy to Home screen' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(last(page)).toHaveText('Pick list: lights, heating, cameras, energy');
  await picks.getByRole('button', { name: 'Remove Lights from Home screen' }).click();
  await expect(last(page)).toHaveText('Pick list: heating, cameras, energy');
  await picks.getByRole('region', { name: 'Home screen' }).getByRole('button', { name: 'Remove all' }).click();
  await expect(last(page)).toHaveText('Pick list:');
  await expect(picks.getByRole('region', { name: 'Home screen' })).toContainText('Nothing here yet');
  await picks.getByRole('button', { name: 'Add all' }).click();
  await expect(picks.getByRole('region', { name: 'Available' }).getByRole('button', { name: /^Add .* to/ })).toHaveCount(0);
});

test.describe('touch', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Touch is emulated in Chromium');
  test.use({ hasTouch: true, viewport: { width: 390, height: 800 } });

  test('a finger drags an entry of the order list by its grip', async ({ page }) => {
    const list = page.getByRole('listbox', { name: 'Warm-up order' });
    await list.scrollIntoViewIfNeeded();
    const from = (await list.getByRole('option', { name: 'Study' }).locator('.grip').boundingBox())!;
    const to = (await list.getByRole('option', { name: 'Bathroom' }).locator('.grip').boundingBox())!;
    const session = await page.context().newCDPSession(page);
    const x = from.x + from.width / 2;
    const touch = (type: string, y: number) => session.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await touch('touchStart', from.y + from.height / 2);
    for (let i = 1; i <= 8; i++) await touch('touchMove', from.y + from.height / 2 + (to.y - from.y) * i / 8);
    await touch('touchEnd', to.y);
    expect(await order(list)).toEqual(['Study', 'Bathroom', 'Kitchen', 'Living room']);
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the page is accessible and fits a phone, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/data.html');
    const check = async () => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => `${node.target} ${node.failureSummary?.split('\n')[1]}`).join(' | ')}`)).toEqual([]);
    };
    await page.getByRole('checkbox', { name: 'Select Hall thermostat' }).check();
    await page.getByRole('listbox', { name: 'Warm-up order' }).getByRole('option', { name: 'Study' }).click();
    await check();
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await check();
  });
}
