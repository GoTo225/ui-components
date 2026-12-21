import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Layout and containers: card, panel, fieldset, tabs, accordion, carousel, toolbar, divider, splitter, scroll area.

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/layout.html');
});
test.afterEach(() => expect(errors).toEqual([]));

const last = (page: Page) => page.locator('#last');

test('a card has its heading, words and actions', async ({ page }) => {
  const card = page.locator('neo-card').first();
  await expect(card.getByRole('heading', { name: 'Living room', level: 3 })).toBeVisible();
  await expect(card.getByRole('button', { name: 'Comfort' })).toBeVisible();
});

test('a panel and a fieldset fold away, and their content cannot be reached then', async ({ page }) => {
  const panel = page.locator('neo-panel');
  await panel.getByRole('button', { name: 'Hide Water heater' }).click();
  await expect(panel).toHaveAttribute('collapsed');
  await expect(last(page)).toHaveText('Water heater: closed');
  await expect(panel.getByText('Heats to 55°')).toBeHidden();
  await panel.getByRole('button', { name: 'Show Water heater' }).click();
  await expect(panel.getByText('Heats to 55°')).toBeVisible();

  const fieldset = page.getByRole('group', { name: 'Night rules' });
  await fieldset.getByRole('button', { name: 'Night rules' }).click();
  await expect(fieldset.getByRole('switch', { name: 'Mute alerts' })).toBeHidden();
  await expect(last(page)).toHaveText('Night rules: closed');
  await fieldset.getByRole('button', { name: 'Night rules' }).press('Enter');
  await expect(fieldset.getByRole('switch', { name: 'Mute alerts' })).toBeVisible();
});

test('tabs show one view, by tap, by keys and by dragging the drop', async ({ page }) => {
  const tabs = page.locator('neo-tabs');
  await expect(tabs.getByRole('tabpanel', { name: 'Day' })).toBeVisible();
  await tabs.getByRole('tab', { name: 'Week' }).click();
  await expect(tabs.getByRole('tabpanel', { name: 'Week' })).toContainText('Away on Saturday');
  await expect(tabs.getByRole('tabpanel', { name: 'Day' })).toBeHidden();
  await expect(last(page)).toHaveText('Tabs: week');
  await page.keyboard.press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: 'Month' })).toBeFocused();
  await expect(tabs.getByRole('tab', { name: 'Month' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Home');
  await expect(tabs.getByRole('tab', { name: 'Day' })).toHaveAttribute('aria-selected', 'true');

  const list = tabs.getByRole('tablist');
  const box = (await list.boundingBox())!;
  await page.mouse.move(box.x + box.width * .15, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .9, box.y + box.height / 2, { steps: 6 });
  await expect(tabs.getByRole('tab', { name: 'Day' })).toHaveAttribute('aria-selected', 'true');
  await page.mouse.up();
  await expect(tabs.getByRole('tab', { name: 'Month' })).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.getByRole('tabpanel', { name: 'Month' })).toBeVisible();
});

test('an accordion opens one answer at a time', async ({ page }) => {
  const first = page.getByRole('button', { name: 'When does Eco start?' });
  const second = page.getByRole('button', { name: 'What does frost protection do?' });
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await second.click();
  await expect(second).toHaveAttribute('aria-expanded', 'true');
  await expect(first).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('region', { name: 'What does frost protection do?' })).toBeVisible();
  await expect(page.getByText('It keeps every room above 7°')).toBeVisible();
  await expect(page.getByRole('region', { name: 'When does Eco start?' })).toBeHidden();
});

test('a carousel goes from slide to slide, and never on its own', async ({ page }) => {
  const carousel = page.getByRole('region', { name: 'Scenes' });
  const previous = carousel.getByRole('button', { name: 'Previous slide' });
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await carousel.getByRole('button', { name: 'Next slide' }).click();
  await expect(carousel.getByRole('button', { name: 'Slide 2 of 3' })).toHaveAttribute('aria-current', 'true');
  await expect(last(page)).toHaveText('Carousel: slide 2');
  await expect(carousel.getByRole('group', { name: 'Slide 2 of 3' })).toBeInViewport();
  await carousel.getByRole('button', { name: 'Slide 3 of 3' }).click();
  await expect(last(page)).toHaveText('Carousel: slide 3');
  await expect(carousel.getByRole('button', { name: 'Next slide' })).toHaveAttribute('aria-disabled', 'true');
  await carousel.locator('.track').focus().catch(() => {});
  await page.keyboard.press('Home');
  await expect(last(page)).toHaveText('Carousel: slide 1');
  await page.keyboard.press('ArrowRight');
  await expect(last(page)).toHaveText('Carousel: slide 2');
  await page.keyboard.press('End');
  await page.waitForTimeout(1500);
  await expect(last(page)).toHaveText('Carousel: slide 3');
});

test('a toolbar is one Tab stop, and the arrow keys go from tool to tool', async ({ page }) => {
  const toolbar = page.getByRole('toolbar', { name: 'Floor plan' });
  await page.getByRole('switch', { name: 'Dark theme' }).focus();
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    if (await toolbar.getByRole('button', { name: 'Select' }).evaluate((element) => element === document.activeElement || element.matches(':focus-within'))) break;
  }
  await expect(toolbar.getByRole('button', { name: 'Select' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(toolbar.getByRole('button', { name: 'Draw walls' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(toolbar.getByRole('button', { name: 'Undo' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(toolbar.getByRole('button', { name: 'Select' })).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Tab');
  await expect(toolbar.getByRole('button', { name: 'Undo' })).not.toBeFocused();
  await expect(toolbar.getByRole('button', { name: 'Select' })).not.toBeFocused();
});

test('a divider with a word, and upright ones', async ({ page }) => {
  await expect(page.getByRole('separator')).toHaveCount(6);
  await expect(page.locator('neo-divider[has-label]')).toHaveText('or');
});

test('the splitter handle is dragged and moved with keys', async ({ page }) => {
  const handle = page.getByRole('separator', { name: 'Rooms and details' });
  await handle.scrollIntoViewIfNeeded();
  const box = (await handle.boundingBox())!;
  const whole = (await page.locator('neo-splitter').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(whole.x + whole.width * .7, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(handle).toHaveAttribute('aria-valuenow', '70');
  await expect(page.locator('#left-share')).toHaveText('70%');
  await expect(last(page)).toHaveText('Splitter: 70');
  await handle.press('ArrowLeft');
  await expect(handle).toHaveAttribute('aria-valuenow', '65');
  await handle.press('End');
  await expect(handle).toHaveAttribute('aria-valuenow', '85');
});

test('the scroll area scrolls, and glass takes it back to the top', async ({ page }) => {
  const area = page.getByRole('region', { name: 'Events' });
  await expect(page.getByRole('button', { name: 'Back to top' })).toHaveCount(0);
  await area.focus();
  await page.keyboard.press('End');
  const top = page.getByRole('button', { name: 'Back to top' });
  await expect(top).toBeVisible();
  await expect(top).toHaveClass(/glass/);
  await top.click();
  await expect.poll(() => area.evaluate((element) => element.scrollTop)).toBe(0);
  await expect(area).toBeFocused();
  await expect(top).toHaveCount(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the page is accessible and fits a phone, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/layout.html');
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => `${node.target} ${node.failureSummary?.split('\n')[1]}`).join(' | ')}`)).toEqual([]);
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}
