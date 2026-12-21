import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

// Overlays, all liquid glass: dialog, drawer, sheet, popover, confirm popup, tooltip, toast, context menu.

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/overlays.html');
});
test.afterEach(() => expect(errors).toEqual([]));

const last = (page: Page) => page.locator('#last');

/** Pulls with the mouse, which takes the same way as a finger. It stays inside the window. */
async function pull(page: Page, element: Locator, by: [number, number]) {
  // Where it rests, not halfway back from an earlier pull.
  await expect.poll(() => element.evaluate((node) => (node.getRootNode() as ShadowRoot).querySelector('dialog')?.getAnimations().length ?? 0)).toBe(0);
  const box = (await element.boundingBox())!;
  const x = box.x + Math.min(30, box.width / 2);
  const y = box.y + Math.min(20, box.height / 2);
  await page.mouse.move(x, y);
  await page.mouse.down();
  // About one move a frame, as a finger does: all at once would be a flick.
  for (let i = 1; i <= 8; i++) {
    await page.mouse.move(x + by[0] * i / 8, y + by[1] * i / 8);
    await page.waitForTimeout(16);
  }
  await page.mouse.up();
}

test('a dialog asks, starts on the safe answer, and gives the focus back', async ({ page }) => {
  const opener = page.getByRole('button', { name: 'Delete room' });
  await opener.click();
  const dialog = page.getByRole('alertdialog', { name: 'Delete this room?' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveClass(/glass/);
  await expect(page.locator('#keep')).toBeFocused();
  // The page behind cannot be reached.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('neo-dialog'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.click();
  await page.locator('#delete').click();
  await expect(dialog).toBeHidden();
  await expect(last(page)).toHaveText('Dialog: deleted');
  await expect(page.locator('neo-toast').getByRole('status')).toHaveText('Kitchen deleted');
});

test('a tap outside closes a dialog, unless it is persistent', async ({ page }) => {
  await page.getByRole('button', { name: 'Delete room' }).click();
  const dialog = page.getByRole('alertdialog');
  await page.mouse.click(10, 10);
  await expect(dialog).toBeHidden();

  await page.locator('#dialog').evaluate((element) => { (element as HTMLElement & { persistent: boolean }).persistent = true; });
  await page.getByRole('button', { name: 'Delete room' }).click();
  await page.mouse.click(10, 10);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  await page.locator('#keep').click();
  await expect(dialog).toBeHidden();
  await expect(last(page)).toHaveText('Dialog: kept');
});

test('a drawer slides in, closes with its button, and is pulled back to its edge', async ({ page }) => {
  const opener = page.getByRole('button', { name: 'Radiator settings' });
  await opener.click();
  const drawer = page.getByRole('dialog', { name: 'Study radiator' });
  await expect(drawer).toBeVisible();
  const box = (await drawer.boundingBox())!;
  expect(box.x + box.width).toBeCloseTo(page.viewportSize()!.width, 0);
  await drawer.getByRole('button', { name: 'Close' }).click();
  await expect(drawer).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.click();
  await pull(page, drawer.getByRole('heading', { name: 'Study radiator' }), [60, 0]);
  await expect(drawer).toBeVisible();
  await pull(page, drawer.getByRole('heading', { name: 'Study radiator' }), [200, 0]);
  await expect(drawer).toBeHidden();

  await opener.click();
  await page.locator('neo-drawer').getByRole('button', { name: 'Save settings' }).click();
  await expect(last(page)).toHaveText('Drawer: saved');
});

test('a sheet rises from the bottom and is pulled down to close', async ({ page }) => {
  await page.getByRole('button', { name: 'Room actions' }).click();
  const sheet = page.getByRole('dialog', { name: 'Kitchen' });
  await expect(sheet).toBeVisible();
  const box = (await sheet.boundingBox())!;
  expect(box.y + box.height).toBeCloseTo(page.viewportSize()!.height, 0);
  await page.locator('neo-sheet').getByRole('button', { name: 'Edit schedule' }).click();
  await expect(sheet).toBeHidden();
  await expect(last(page)).toHaveText('Sheet: Edit schedule');

  await page.getByRole('button', { name: 'Room actions' }).click();
  await pull(page, sheet.getByRole('heading', { name: 'Kitchen' }), [0, 200]);
  await expect(sheet).toBeHidden();
});

test('a popover opens from its button and closes with Escape or a tap outside', async ({ page }) => {
  const opener = page.getByRole('button', { name: 'What is Eco?' });
  await expect(opener).toHaveAttribute('aria-expanded', 'false');
  await opener.click();
  const popover = page.getByRole('dialog', { name: 'Eco mode' });
  await expect(popover).toBeVisible();
  await expect(opener).toHaveAttribute('aria-expanded', 'true');
  const eco = page.locator('neo-popover').getByRole('switch', { name: 'Use Eco on weekdays' });
  await eco.click();
  await expect(eco).not.toBeChecked();
  await page.keyboard.press('Escape');
  await expect(popover).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.click();
  await page.mouse.click(10, 10);
  await expect(popover).toBeHidden();
  await opener.click();
  await expect(popover).toBeVisible();
  await opener.click();
  await expect(popover).toBeHidden();
});

test('a confirm popup starts on the safe answer', async ({ page }) => {
  const opener = page.getByRole('button', { name: 'Remove sensor' });
  await opener.click();
  const popup = page.getByRole('alertdialog', { name: 'Remove the kitchen sensor?' });
  await expect(popup).toBeVisible();
  await expect(popup.getByRole('button', { name: 'Keep it' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(popup).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(last(page)).toHaveText('Nothing changed yet');

  await opener.click();
  await popup.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(popup).toBeHidden();
  await expect(last(page)).toHaveText('Confirm popup: removed');
});

test('a tooltip shows under the mouse and on keyboard focus, and describes its button', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Cooler' });
  await expect(button).toHaveAccessibleDescription('Turn the heating down by one degree');
  const tip = page.locator('neo-tooltip').nth(2).locator('.tip');
  await expect(tip).toBeHidden();
  await button.hover();
  await expect(tip).toBeVisible();
  await expect(tip).toHaveClass(/glass/);
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await page.mouse.move(5, 5);

  await page.getByRole('button', { name: 'Lights off', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: 'Lock' })).toBeFocused();
  await expect(page.locator('neo-tooltip').nth(1).locator('.tip')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('neo-tooltip').nth(1).locator('.tip')).toBeHidden();
  await expect(tip).toBeVisible();
});

test('toasts are read out, have an action, and go away by button, swipe or time', async ({ page }) => {
  await page.clock.install();
  await page.goto('/overlays.html');
  await page.getByRole('button', { name: 'Turn all lights off' }).click();
  const toast = page.locator('neo-toast .toast');
  await expect(toast).toHaveCount(1);
  await expect(page.locator('neo-toast').getByRole('status')).toHaveText('All lights are off');
  await toast.getByRole('button', { name: 'Undo' }).click();
  await expect(last(page)).toHaveText('Toast: undone');
  await expect(toast).toHaveCount(0);

  await page.getByRole('button', { name: 'Lose the hub' }).click();
  await expect(page.locator('neo-toast').getByRole('alert')).toHaveText('The hub is offline');
  await toast.getByRole('button', { name: 'Dismiss' }).click();
  await expect(toast).toHaveCount(0);

  await page.getByRole('button', { name: 'Save room' }).click();
  await pull(page, toast, [220, 0]);
  await expect(toast).toHaveCount(0);

  await page.getByRole('button', { name: 'Save room' }).click();
  await page.mouse.move(5, 5);
  await page.clock.runFor(4000);
  await expect(toast).toHaveCount(1);
  // While the mouse is on it, it waits. (The fake clock stops the frames that hover() waits for.)
  const box = (await toast.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + box.height / 2);
  await page.clock.runFor(8000);
  await expect(toast).toHaveCount(1);
  await page.mouse.move(5, 5);
  await page.clock.runFor(2000);
  await expect(toast).toHaveCount(0);
});

test('a context menu opens where it is asked for, by mouse and by keys', async ({ page }) => {
  const area = page.getByRole('group', { name: 'Living room' });
  const box = (await area.boundingBox())!;
  await page.mouse.click(box.x + 200, box.y + 40, { button: 'right' });
  const menu = page.getByRole('menu', { name: 'Living room' });
  await expect(menu).toBeVisible();
  await expect(menu).toHaveClass(/glass/);
  const at = (await menu.boundingBox())!;
  expect(Math.abs(at.x - (box.x + 200))).toBeLessThan(4);
  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(menu).toBeHidden();
  await expect(last(page)).toHaveText('Context menu: boost');

  await area.focus();
  await page.keyboard.press('Shift+F10');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(area).toBeFocused();
});

test.describe('with a finger', () => {
  test.use({ hasTouch: true });

  test('pressing and holding opens the context menu, and a resting finger shows a tooltip', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can send touches');
    const cdp = await page.context().newCDPSession(page);
    const hold = async (locator: Locator, ms: number) => {
      const box = (await locator.boundingBox())!;
      const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      await page.waitForTimeout(ms);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await hold(page.getByRole('group', { name: 'Living room' }), 800);
    const menu = page.getByRole('menu', { name: 'Living room' });
    await expect(menu).toBeVisible();
    await page.getByRole('menuitem', { name: 'Rename' }).tap();
    await expect(last(page)).toHaveText('Context menu: rename');

    await hold(page.getByRole('button', { name: 'Lock' }), 700);
    await expect(page.locator('neo-tooltip').nth(1).locator('.tip')).toBeVisible();
    await expect(page.locator('neo-tooltip').nth(1).locator('.tip')).toBeHidden({ timeout: 4000 });
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the page and its open overlays are accessible and fit a phone, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/overlays.html');
    const check = async () => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => `${node.target} ${node.failureSummary?.split('\n')[1]}`).join(' | ')}`)).toEqual([]);
    };
    await page.getByRole('button', { name: 'Turn all lights off' }).click();
    await page.getByRole('button', { name: 'Lose the hub' }).click();
    await check();
    for (const name of ['Delete room', 'Radiator settings', 'Room actions']) {
      await page.getByRole('button', { name }).click();
      await page.waitForTimeout(200);
      await check();
      await page.keyboard.press('Escape');
    }
    for (const name of ['What is Eco?', 'Remove sensor']) {
      await page.getByRole('button', { name }).click();
      await check();
      await page.keyboard.press('Escape');
    }
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}
