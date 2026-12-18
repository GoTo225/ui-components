import { expect, test, type Page } from '@playwright/test';

const errors: string[] = [];
test.beforeEach(async ({ page }, { project }) => {
  errors.length = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(project.metadata['page']);
});
test.afterEach(() => expect(errors).toEqual([]));

const toggle = (page: Page, name: string) => page.getByRole('switch', { name, exact: true });
const trigger = (page: Page) => page.getByRole('button', { name: 'Device options' });
const menu = (page: Page) => page.getByRole('menu', { name: 'Device options' });
const item = (page: Page, name: string) => page.getByRole('menuitem', { name, exact: true });

test.describe('switch', () => {
  test('starts as told and reports each change', async ({ page }) => {
    const night = toggle(page, 'Night mode');
    await expect(night).toBeChecked();
    await night.click();
    await expect(night).not.toBeChecked();
    await expect(page.locator('#night-out')).toHaveText('off');
    await night.click();
    await expect(page.locator('#night-out')).toHaveText('on');
  });

  test('works with the keyboard', async ({ page, browserName }) => {
    const night = toggle(page, 'Night mode');
    await toggle(page, 'Dark theme').focus();
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(night).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.locator('#night-out')).toHaveText('off');
  });

  test('cannot be used while disabled', async ({ page }) => {
    const off = toggle(page, 'Not available');
    await expect(off).toBeDisabled();
    await off.click({ force: true });
    await expect(off).not.toBeChecked();
    await expect(off).not.toHaveAttribute('tabindex');
  });

  test('is big enough to touch', async ({ page }) => {
    const box = (await toggle(page, 'Night mode').boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
  });

  test('changes the theme', async ({ page }) => {
    await toggle(page, 'Dark theme').click();
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(39, 49, 46)');
  });
});

test.describe('form', () => {
  test('is held back until the required switch is on, then sends the values', async ({ page }) => {
    const save = page.getByRole('button', { name: 'Save' });
    await save.click();
    await page.waitForTimeout(100);
    await expect(page.locator('#form-out')).toHaveText('not sent');
    // The browser's message must not damage the switch. WebKit once replaced its content.
    expect((await toggle(page, 'Accept the terms').boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await toggle(page, 'Accept the terms').click();
    await save.click();
    await expect(page.locator('#form-out')).toHaveText('{"terms":"yes"}');
    await toggle(page, 'Away').click();
    await save.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#form-out')).toHaveText('{"away":"on","terms":"yes"}');
  });

  test('resets', async ({ page }) => {
    await toggle(page, 'Away').click();
    await expect(toggle(page, 'Away')).toBeChecked();
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(toggle(page, 'Away')).not.toBeChecked();
  });
});

test.describe('menu', () => {
  test('opens, reports the choice, and gives focus back', async ({ page }) => {
    await expect(menu(page)).toBeHidden();
    await trigger(page).click();
    await expect(menu(page)).toBeVisible();
    await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
    await item(page, 'Move to room').click();
    await expect(page.locator('#menu-out')).toHaveText('move');
    await expect(menu(page)).toBeHidden();
    await expect(trigger(page)).toBeFocused();
    await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('a second press on the button closes it', async ({ page }) => {
    await trigger(page).click();
    await expect(menu(page)).toBeVisible();
    await trigger(page).click();
    await expect(menu(page)).toBeHidden();
    await page.waitForTimeout(300);
    await expect(menu(page)).toBeHidden();
    await trigger(page).click();
    await expect(menu(page)).toBeVisible();
  });

  test('works with the keyboard', async ({ page }) => {
    await trigger(page).focus();
    await page.keyboard.press('Enter');
    await expect(item(page, 'Rename')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(item(page, 'Move to room')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(item(page, 'Unpair')).toBeFocused(); // skips the disabled entry
    await page.keyboard.press('ArrowDown');
    await expect(item(page, 'Rename')).toBeFocused();
    await page.keyboard.press('m');
    await expect(item(page, 'Move to room')).toBeFocused();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await expect(page.locator('#menu-out')).toHaveText('unpair');
    await expect(menu(page)).toBeHidden();

    await page.keyboard.press('ArrowUp');
    await expect(item(page, 'Unpair')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    await expect(trigger(page)).toBeFocused();
  });

  test('a disabled entry does nothing', async ({ page }) => {
    await trigger(page).click();
    await item(page, 'Update').click({ force: true });
    await expect(menu(page)).toBeVisible();
    await expect(page.locator('#menu-out')).toHaveText('nothing chosen');
  });

  test('a press outside closes it', async ({ page }) => {
    await trigger(page).click();
    await expect(menu(page)).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(menu(page)).toBeHidden();
  });

  test('is glass and stays on the screen', async ({ page }) => {
    for (const size of [{ width: 360, height: 640 }, { width: 1000, height: 420 }]) {
      await page.setViewportSize(size);
      await trigger(page).scrollIntoViewIfNeeded();
      await trigger(page).click();
      await expect(menu(page)).toHaveCSS('opacity', '1');
      const box = (await menu(page).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(size.width);
      expect(box.y + box.height).toBeLessThanOrEqual(size.height);
      expect(await menu(page).evaluate((panel) => {
        const style = getComputedStyle(panel);
        return style.backdropFilter || style.getPropertyValue('-webkit-backdrop-filter');
      })).toContain('blur(14px)');
      await page.keyboard.press('Escape');
      await expect(menu(page)).toBeHidden();
    }
  });
});
