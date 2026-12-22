import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Navigation: nav bar, sidebar, bottom bar, breadcrumb, steps, pagination, menubar, tiered menu, command palette, scroll to top.

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/navigation.html');
});
test.afterEach(() => expect(errors).toEqual([]));

const last = (page: Page) => page.locator('#last');

test('the nav bar marks the current place, and on a phone puts the places in a menu', async ({ page }) => {
  const bar = page.locator('neo-nav-bar');
  await expect(bar.getByRole('button', { name: 'Overview' })).toHaveAttribute('aria-current', 'page');
  await bar.getByRole('button', { name: 'Security 2' }).click();
  await expect(bar.getByRole('button', { name: 'Security 2' })).toHaveAttribute('aria-current', 'page');
  await expect(bar.getByRole('button', { name: 'Overview' })).not.toHaveAttribute('aria-current', 'page');
  await expect(last(page)).toHaveText('nav bar: security');

  await page.setViewportSize({ width: 390, height: 800 });
  await expect(bar.getByRole('button', { name: 'Rooms' })).toBeHidden();
  const menu = bar.getByRole('button', { name: 'Menu' });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(bar.getByRole('button', { name: 'Security 2' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(bar.getByRole('button', { name: 'Automations' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(last(page)).toHaveText('nav bar: automations');
  await expect(bar.getByRole('button', { name: 'Automations' })).toBeHidden();
  await expect(menu).toBeFocused();
});

test('a router can cancel going somewhere and go itself', async ({ page }) => {
  await page.evaluate(() => document.querySelector('neo-nav-bar')!.addEventListener('neo-navigate', (event) => event.preventDefault()));
  const bar = page.locator('neo-nav-bar');
  await bar.getByRole('button', { name: 'Energy' }).click();
  await expect(bar.getByRole('button', { name: 'Overview' })).toHaveAttribute('aria-current', 'page');
  await expect(bar.getByRole('button', { name: 'Energy' })).not.toHaveAttribute('aria-current', 'page');
});

test('the sidebar folds its groups, and as a rail opens a group beside it', async ({ page }) => {
  const sidebar = page.locator('neo-sidebar');
  const rooms = sidebar.getByRole('button', { name: 'Rooms' });
  await expect(rooms).toHaveAttribute('aria-expanded', 'true');
  await expect(sidebar.getByRole('button', { name: 'Kitchen' })).toHaveAttribute('aria-current', 'page');
  const devices = sidebar.getByRole('button', { name: 'Devices' });
  await devices.click();
  await sidebar.getByRole('button', { name: 'Heating' }).click();
  await expect(last(page)).toHaveText('sidebar: heating');
  await expect(sidebar.getByRole('button', { name: 'Heating' })).toHaveAttribute('aria-current', 'page');
  await rooms.click();
  await expect(sidebar.getByRole('button', { name: 'Kitchen' })).toBeHidden();
  await expect(sidebar.getByRole('button', { name: 'Settings' })).toHaveAttribute('aria-disabled', 'true');

  await sidebar.getByRole('button', { name: 'Narrow the sidebar' }).click();
  await expect(last(page)).toHaveText('Sidebar: rail');
  await expect(sidebar).toHaveAttribute('collapsed');
  await expect.poll(async () => (await sidebar.boundingBox())!.width).toBeLessThan(100);
  await expect(sidebar.getByRole('button', { name: 'Alerts 3' })).toBeVisible();
  await sidebar.getByRole('button', { name: 'Devices' }).click();
  const flyout = sidebar.getByRole('group', { name: 'Devices' });
  await expect(flyout).toBeVisible();
  await expect(flyout.getByRole('button', { name: 'Heating' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(flyout.getByRole('button', { name: 'Sensors' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(flyout).toBeHidden();
  await expect(sidebar.getByRole('button', { name: 'Devices' })).toBeFocused();
  await sidebar.getByRole('button', { name: 'Devices' }).click();
  await flyout.getByRole('button', { name: 'Lights' }).click();
  await expect(flyout).toBeHidden();
  await expect(last(page)).toHaveText('sidebar: lights');
  await sidebar.getByRole('button', { name: 'Widen the sidebar' }).click();
  await expect(last(page)).toHaveText('Sidebar: wide');
});

test('the bottom bar goes by tap, and by dragging its drop of glass', async ({ page }) => {
  const bar = page.locator('neo-bottom-bar');
  await bar.getByRole('button', { name: 'Energy' }).click();
  await expect(bar.getByRole('button', { name: 'Energy' })).toHaveAttribute('aria-current', 'page');
  await expect(last(page)).toHaveText('bottom bar: energy');

  const home = (await bar.getByRole('button', { name: 'Home' }).boundingBox())!;
  const settings = (await bar.getByRole('button', { name: 'Settings' }).boundingBox())!;
  await page.mouse.move(home.x + home.width / 2, home.y + home.height / 2);
  await page.mouse.down();
  await page.mouse.move(settings.x + settings.width / 2, settings.y + settings.height / 2, { steps: 8 });
  // Held, nowhere is gone to yet.
  await expect(bar.getByRole('button', { name: 'Energy' })).toHaveAttribute('aria-current', 'page');
  await page.mouse.up();
  await expect(bar.getByRole('button', { name: 'Settings' })).toHaveAttribute('aria-current', 'page');
  await expect(last(page)).toHaveText('bottom bar: settings');
});

test('the breadcrumb leads back up, and on a phone hides the middle behind a button', async ({ page }) => {
  const crumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(crumb.locator('[aria-current=page]')).toHaveText('Ceiling lamp');
  await crumb.getByRole('button', { name: 'Kitchen' }).click();
  await expect(last(page)).toHaveText('breadcrumb: kitchen');

  await page.setViewportSize({ width: 390, height: 800 });
  await expect(crumb.getByRole('button', { name: 'Kitchen' })).toBeHidden();
  await expect(crumb.getByRole('button', { name: 'Home' })).toBeVisible();
  await crumb.getByRole('button', { name: 'More levels' }).click();
  await expect(crumb.getByRole('button', { name: 'Ground floor' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(crumb.getByRole('button', { name: 'Lights' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(last(page)).toHaveText('breadcrumb: lights');
  await expect(crumb.getByRole('button', { name: 'Lights' })).toBeHidden();
});

test('steps show what is done, and a linear one goes back only', async ({ page }) => {
  const steps = page.locator('neo-steps');
  await expect(steps.getByText('Step 3 of 4')).toBeAttached();
  await expect(steps.locator('[aria-current=step]')).toContainText('Name');
  await expect(steps.getByRole('button')).toHaveCount(2);
  await steps.getByRole('button', { name: /Connect/ }).click();
  await expect(last(page)).toHaveText('Steps: connect');
  await expect(steps.locator('[aria-current=step]')).toContainText('Connect');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(steps.locator('[aria-current=step]')).toContainText('Room');
  await expect(steps.getByRole('button')).toHaveCount(3);
});

test('pagination goes page by page, and to the last', async ({ page }) => {
  const pages = page.getByRole('navigation', { name: 'Event log pages' });
  const previous = pages.getByRole('button', { name: 'Previous page' });
  await expect(previous).toBeDisabled();
  await pages.getByRole('button', { name: 'Next page' }).click();
  await expect(pages.getByRole('button', { name: 'Page 2 of 24' })).toHaveAttribute('aria-current', 'page');
  await expect(last(page)).toHaveText('Pagination: page 2');
  await pages.getByRole('button', { name: 'Page 24 of 24' }).click();
  await expect(pages.getByRole('button', { name: 'Next page' })).toBeDisabled();
  await expect(pages.getByRole('button', { name: 'Page 21 of 24' })).toBeVisible();
  await pages.getByRole('button', { name: 'Page 1 of 24' }).click();
  await expect(pages.getByRole('button', { name: 'Page 5 of 24' })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(pages.getByText('Page 1 of 24')).toBeVisible();
  await pages.getByRole('button', { name: 'Next page' }).click();
  await expect(pages.getByText('Page 2 of 24')).toBeVisible();
});

test('the menubar goes from menu to menu with the keys, into submenus and back', async ({ page }) => {
  const bar = page.getByRole('menubar', { name: 'Home app' });
  const home = bar.getByRole('menuitem', { name: 'Home', exact: true });
  await home.focus();
  await page.keyboard.press('ArrowRight');
  const devices = bar.getByRole('menuitem', { name: 'Devices' });
  await expect(devices).toBeFocused();
  await expect(devices).toHaveAttribute('tabindex', '0');
  await expect(home).toHaveAttribute('tabindex', '-1');
  await page.keyboard.press('ArrowDown');
  await expect(devices).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('menuitem', { name: 'Add a device' })).toBeFocused();
  // Update all cannot be chosen, so it is passed by.
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Unpair' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  const move = page.getByRole('menuitem', { name: 'Move to room' });
  await expect(move).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(move).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('menuitem', { name: 'Living room' })).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(move).toHaveAttribute('aria-expanded', 'false');
  await expect(move).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(last(page)).toHaveText('menubar: kitchen');
  await expect(devices).toBeFocused();
  await expect(page.getByRole('menu', { name: 'Devices' })).toBeHidden();

  // With a menu open, Right goes to the next menu and opens it.
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowRight');
  await expect(bar.getByRole('menuitem', { name: 'View' })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('menuitem', { name: 'As tiles' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(bar.getByRole('menuitem', { name: 'View' })).toBeFocused();
  await expect(page.getByRole('menu', { name: 'View' })).toBeHidden();
});

test('with a mouse the menubar opens a menu on press, and the others on the way over', async ({ page }) => {
  const bar = page.getByRole('menubar', { name: 'Home app' });
  await bar.getByRole('menuitem', { name: 'Home', exact: true }).click();
  await expect(page.getByRole('menu', { name: 'Home' })).toBeVisible();
  await bar.getByRole('menuitem', { name: 'View' }).hover();
  await expect(page.getByRole('menu', { name: 'View' })).toBeVisible();
  await expect(page.getByRole('menu', { name: 'Home' })).toBeHidden();
  await page.getByRole('menuitem', { name: 'As a list' }).click();
  await expect(last(page)).toHaveText('menubar: list');
  await expect(page.getByRole('menu', { name: 'View' })).toBeHidden();
  await bar.getByRole('menuitem', { name: 'Help' }).click();
  await expect(last(page)).toHaveText('menubar: help');
  // A second press on an open menu closes it.
  await bar.getByRole('menuitem', { name: 'Devices' }).click();
  await expect(page.getByRole('menu', { name: 'Devices' })).toBeVisible();
  await bar.getByRole('menuitem', { name: 'Devices' }).click();
  await expect(page.getByRole('menu', { name: 'Devices' })).toBeHidden();
});

test('the tiered menu opens submenus beside it on hover, and gives the focus back', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Add' });
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const device = page.getByRole('menuitem', { name: 'Device', exact: true });
  await expect(device).toBeFocused();
  await device.hover();
  const sub = page.getByRole('menu', { name: 'Device', exact: true });
  await expect(sub).toBeVisible();
  const [root, beside] = await Promise.all([page.getByRole('menu', { name: 'Add' }).boundingBox(), sub.boundingBox()]);
  expect(beside!.x).toBeGreaterThan(root!.x + root!.width - 10);
  await page.getByRole('menuitem', { name: 'Sensor' }).hover();
  await page.getByRole('menuitem', { name: 'Door or window' }).click();
  await expect(last(page)).toHaveText('tiered menu: door');
  await expect(sub).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');

  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('menuitem', { name: 'Automation' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('on a phone a submenu lies over its menu and has a way back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByRole('button', { name: 'Add' }).click();
  await page.getByRole('menuitem', { name: 'Device', exact: true }).click();
  const sub = page.getByRole('menu', { name: 'Device', exact: true });
  await expect(sub).toBeVisible();
  const left = async (name: string) => (await page.getByRole('menu', { name, exact: true }).boundingBox())!.x;
  await expect.poll(async () => Math.abs(await left('Device') - await left('Add'))).toBeLessThan(1);
  const back = sub.getByRole('menuitem', { name: 'Device', exact: true });
  await back.click();
  await expect(sub).toBeHidden();
  await expect(page.getByRole('menu', { name: 'Add' })).toBeVisible();
});

test('the command palette opens with Ctrl K, finds by any word, and runs on Enter', async ({ page }) => {
  await page.keyboard.press('Control+k');
  const palette = page.getByRole('dialog', { name: 'Commands' });
  await expect(palette).toBeVisible();
  const search = palette.getByRole('combobox', { name: 'Search commands and rooms' });
  await expect(search).toBeFocused();
  await search.fill('lamp');
  await expect(palette.getByRole('option')).toHaveText(['Turn all lights off Ctrl+L']);
  await search.fill('room');
  await expect(palette.getByRole('option', { name: 'Kitchen' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await expect(palette.getByRole('option', { name: 'Living room' })).toHaveAttribute('aria-selected', 'true');
  await expect(search).toHaveAttribute('aria-activedescendant', 'c1');
  await page.keyboard.press('Enter');
  await expect(palette).toBeHidden();
  await expect(last(page)).toHaveText('command palette: living');

  await page.getByRole('button', { name: 'Search Ctrl K' }).click();
  await expect(search).toHaveValue('');
  await search.fill('zzz');
  await expect(palette.getByRole('status')).toHaveText('Nothing found');
  await search.fill('restart');
  await page.keyboard.press('Enter');
  await expect(palette).toBeVisible();
  await search.fill('lock');
  await palette.getByRole('option', { name: 'Lock every door' }).click();
  await expect(last(page)).toHaveText('command palette: lock');
});

test('the button back to the top shows only far down', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Back to top' });
  await expect(button).toBeHidden();
  await page.mouse.wheel(0, 1600);
  await expect(button).toBeVisible();
  await button.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(button).toBeHidden();
});

test.describe('touch', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Touch is emulated in Chromium');
  test.use({ hasTouch: true, viewport: { width: 390, height: 800 } });

  test('the drop of the bottom bar follows a finger', async ({ page }) => {
    const bar = page.locator('neo-bottom-bar');
    await bar.scrollIntoViewIfNeeded();
    await bar.getByRole('button', { name: 'Rooms' }).tap();
    await expect(last(page)).toHaveText('bottom bar: rooms');
    const from = (await bar.getByRole('button', { name: 'Rooms' }).boundingBox())!;
    const to = (await bar.getByRole('button', { name: 'Alerts 3' }).boundingBox())!;
    const session = await page.context().newCDPSession(page);
    const touch = (type: string, x: number) => session.send('Input.dispatchTouchEvent', {
      type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: from.y + from.height / 2 }],
    });
    await touch('touchStart', from.x + from.width / 2);
    for (let i = 1; i <= 8; i++) await touch('touchMove', from.x + from.width / 2 + (to.x - from.x) * i / 8);
    await touch('touchEnd', to.x + to.width / 2);
    await expect(bar.getByRole('button', { name: 'Alerts 3' })).toHaveAttribute('aria-current', 'page');
    await expect(last(page)).toHaveText('bottom bar: alerts');
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the page and its open menus are accessible and fit a phone, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/navigation.html');
    const check = async () => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => `${node.target} ${node.failureSummary?.split('\n')[1]}`).join(' | ')}`)).toEqual([]);
    };
    await check();
    await page.getByRole('menuitem', { name: 'Devices' }).click();
    await page.getByRole('menuitem', { name: 'Move to room' }).click();
    await check();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Add' }).click();
    await check();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Control+k');
    await page.keyboard.type('o');
    await check();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Narrow the sidebar' }).click();
    await page.locator('neo-sidebar').getByRole('button', { name: 'Rooms' }).click();
    await check();
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.locator('neo-nav-bar').getByRole('button', { name: 'Menu' }).click();
    await check();
  });
}
