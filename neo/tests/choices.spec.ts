import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/choices.html');
});
test.afterEach(() => expect(errors).toEqual([]));

const send = (page: Page) => page.getByRole('button', { name: 'Save', exact: true }).click();
const value = (page: Page, selector: string) => page.locator(selector).evaluate((element) => (element as HTMLElement & { value: unknown }).value);
const watch = (page: Page, selector: string) => page.locator(selector).evaluate((element) => {
  const seen: string[] = [];
  Object.assign(window, { seen });
  for (const type of ['input', 'change']) element.addEventListener(type, () => seen.push(type));
});
const seen = (page: Page) => page.evaluate(() => (window as unknown as { seen: string[] }).seen);
const device = (page: Page) => page.getByRole('combobox', { name: 'Device' });
const start = { device: 'Kitchen sensor', place: 'On the shelf', rooms: 'Kitchen,Study', heat: 'hall,kitchen,living,study', sensor: 'study', plan: 'scheduled', labels: 'Upstairs,Rented', serial: 'NK-40-72', code: '407182', locked: 'on' };

async function complete(page: Page) {
  await device(page).fill('kitchen');
  await device(page).press('Enter');
  await expect.poll(() => value(page, 'neo-combobox[name=device]'), { message: 'the device was chosen' }).toBe('Kitchen sensor');
  await page.getByRole('textbox', { name: 'Serial number' }).press('End');
  await page.getByRole('textbox', { name: 'Serial number' }).pressSequentially('2');
  await expect.poll(() => value(page, 'neo-mask[name=serial]'), { message: 'the serial number was completed' }).toBe('NK-40-72');
  await page.getByRole('textbox', { name: 'Pairing code' }).focus();
  await page.keyboard.type('182');
  await expect.poll(() => value(page, 'neo-code-input[name=code]'), { message: 'the pairing code was completed' }).toBe('407182');
}

test('the form waits for what is missing, sends lists under one name, and resets', async ({ page }) => {
  const sent = async () => { const text = (await page.locator('#out').textContent())!; return text.startsWith('{') ? JSON.parse(text) as unknown : text; };
  await send(page);
  await expect(device(page)).toBeFocused();
  expect(await sent()).toBe('not sent');
  await complete(page);
  await send(page);
  await expect.poll(sent).toEqual(start);
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(device(page)).toHaveValue('');
  expect(await value(page, 'neo-multi-select')).toEqual(['Kitchen', 'Study']);
  expect(await value(page, 'neo-tag-input')).toEqual(['Upstairs', 'Rented']);
  await expect(page.getByRole('textbox', { name: 'Pairing code' })).toHaveValue('407');
});

test('a combobox finds by typing, and goes back when nothing was chosen', async ({ page }) => {
  await watch(page, 'neo-combobox[name=device]');
  const field = device(page);
  const list = page.getByRole('listbox', { name: 'Device' });
  await field.click();
  await expect(list.getByRole('option')).toHaveCount(10);
  await field.pressSequentially('cafe');
  await expect(list.getByRole('option')).toHaveText(['Café machine']);
  await expect(field).toHaveAttribute('aria-activedescendant', /option-0/);
  await page.keyboard.press('Enter');
  await expect(field).toHaveValue('Café machine');
  await expect(list).toBeHidden();
  expect(await value(page, 'neo-combobox[name=device]')).toBe('Café machine');
  expect((await seen(page)).filter((type) => type === 'change')).toHaveLength(1);
  // Nothing like it: the old choice stays.
  await field.fill('zzz');
  await expect(page.getByText('Nothing found')).toBeVisible();
  await field.blur();
  await expect(field).toHaveValue('Café machine');
  // With the mouse, and the arrows past the end.
  await field.click();
  await list.getByRole('option', { name: 'Garage door' }).click();
  await expect(field).toHaveValue('Garage door');
  await expect(field).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(field).toHaveValue('Hall thermostat');
  // Emptied is no choice.
  await field.fill('');
  await field.blur();
  expect(await value(page, 'neo-combobox[name=device]')).toBe('');
  // Where any text is fine, it stays.
  const free = page.getByRole('combobox', { name: 'Where it is' });
  await free.fill('Under the bed');
  await free.blur();
  expect(await value(page, 'neo-combobox[name=place]')).toBe('Under the bed');
});

test('a multi-select stays open, and keeps the order of the list', async ({ page }) => {
  const field = page.getByRole('combobox', { name: 'Rooms', exact: true });
  await expect(field).toHaveValue('Kitchen, Study');
  await field.click();
  const list = page.getByRole('listbox', { name: 'Rooms' });
  await expect(list.getByRole('option', { name: 'Kitchen' })).toBeFocused();
  await list.getByRole('option', { name: 'Bathroom' }).click();
  await expect(field).toHaveValue('Kitchen, Bathroom, Study');
  await expect(list.getByRole('option', { name: 'Cellar' })).toHaveAttribute('aria-disabled', 'true');
  await list.getByRole('option', { name: 'Hall' }).click();
  await expect(field).toHaveValue('4 chosen');
  await page.keyboard.press('Home');
  await page.keyboard.press('Space');
  expect(await value(page, 'neo-multi-select')).toEqual(['Bathroom', 'Study', 'Hall']);
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(field).toBeFocused();
  // It looks like text, but nothing can be typed.
  await page.keyboard.type('x');
  await expect(field).toHaveValue('Bathroom, Study, Hall');
});

test('a tree select takes whole groups, and folds them', async ({ page }) => {
  const field = page.getByRole('combobox', { name: 'Rooms to heat' });
  await expect(field).toHaveValue('Ground floor, Study');
  await field.click();
  const tree = page.getByRole('tree');
  const upstairs = tree.getByRole('treeitem', { name: 'Upstairs' });
  await expect(upstairs).toHaveAttribute('aria-checked', 'mixed');
  await upstairs.click();
  await expect(upstairs).toHaveAttribute('aria-checked', 'true');
  await expect(field).toHaveValue('Ground floor, Upstairs');
  await tree.getByRole('treeitem', { name: 'Kitchen' }).click();
  await expect(field).toHaveValue('Hall, Living room, Upstairs');
  // The garden cannot be chosen, so the group takes the garage only.
  await tree.getByRole('treeitem', { name: 'Outside' }).click();
  await expect(tree.getByRole('treeitem', { name: 'Outside' })).toHaveAttribute('aria-checked', 'mixed');
  expect(await value(page, 'neo-tree-select')).toEqual(['hall', 'living', 'study', 'bath', 'garage']);
  await tree.getByRole('treeitem', { name: 'Bathroom' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(upstairs).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(tree.getByRole('treeitem', { name: 'Bathroom' })).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(tree.getByRole('treeitem', { name: 'Bathroom' })).toBeVisible();
});

test('a cascade select goes step by step', async ({ page }) => {
  const field = page.getByRole('combobox', { name: 'Sensor in' });
  await expect(field).toHaveValue('Upstairs / Study');
  await field.press('Enter');
  await expect(page.getByRole('treeitem', { name: 'Study' })).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('treeitem', { name: 'Upstairs' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('treeitem', { name: 'Hall' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(field).toHaveValue('Ground floor / Kitchen');
  await expect(field).toBeFocused();
  await field.click();
  await page.getByRole('treeitem', { name: 'Outside' }).click();
  await page.getByRole('treeitem', { name: 'Garage' }).click();
  expect(await value(page, 'neo-cascade-select')).toBe('garage');
});

test('a listbox follows the keys, past what is turned off', async ({ page }) => {
  await watch(page, 'neo-listbox');
  const list = page.getByRole('listbox', { name: 'Heating plan' });
  await list.getByRole('option', { name: /Steady/ }).click();
  await page.keyboard.press('ArrowDown');
  await expect(list.getByRole('option', { name: /Away/ })).toBeFocused();
  expect(await value(page, 'neo-listbox')).toBe('away');
  await page.keyboard.press('ArrowDown');
  expect(await value(page, 'neo-listbox')).toBe('away');
  expect(await seen(page)).toEqual(['input', 'change', 'input', 'change']);
});

test('tags: typed, pasted, taken away', async ({ page }) => {
  const field = page.getByRole('textbox', { name: 'Labels' });
  const tags = () => value(page, 'neo-tag-input');
  await field.pressSequentially('Quiet');
  await field.press('Enter');
  expect(await tags()).toEqual(['Upstairs', 'Rented', 'Quiet']);
  await expect(page.locator('#out')).toHaveText('not sent'); // Enter belongs to the tag
  await field.pressSequentially('quiet,North,');
  expect(await tags()).toEqual(['Upstairs', 'Rented', 'Quiet', 'North']);
  await field.press('Backspace');
  await page.locator('neo-tag-input').getByRole('button', { name: 'Remove Upstairs' }).click();
  expect(await tags()).toEqual(['Rented', 'Quiet']);
  await expect(field).toBeFocused();
  await field.pressSequentially('Last');
  await field.blur();
  expect(await tags()).toEqual(['Rented', 'Quiet', 'Last']);
});

test('a mask puts the dashes in, and the caret stays where the user types', async ({ page }) => {
  const field = page.getByRole('textbox', { name: 'Serial number' });
  await field.fill('');
  await field.pressSequentially('a1b4x0 72');
  await expect(field).toHaveValue('AB-40-72');
  // Over a dash.
  await field.evaluate((element) => (element as HTMLInputElement).setSelectionRange(3, 3));
  await page.keyboard.press('Backspace');
  await expect(field).toHaveValue('A');
  await field.fill('zz1234');
  await expect(field).toHaveValue('ZZ-12-34');
  await field.evaluate((element) => (element as HTMLInputElement).setSelectionRange(4, 5));
  await page.keyboard.type('9');
  await expect(field).toHaveValue('ZZ-19-34');
  await field.press('Backspace');
  await expect(field).toHaveValue('ZZ-13-4');
  await field.blur();
  await expect(page.locator('neo-mask')).toContainText('Two letters and four digits');
});

test('a code goes into its boxes, and tells when it is complete', async ({ page }) => {
  const field = page.getByRole('textbox', { name: 'Pairing code' });
  await watch(page, 'neo-code-input');
  await field.focus();
  await page.keyboard.type('1a82');
  await expect(field).toHaveValue('407182');
  await expect.poll(() => seen(page)).toEqual(['input', 'input', 'input', 'input', 'change']);
  // A press on a box replaces what is in it.
  const cell = (await page.locator('neo-code-input .cell').nth(1).boundingBox())!;
  await page.mouse.click(cell.x + cell.width / 2, cell.y + 20);
  await page.keyboard.type('9');
  await expect(field).toHaveValue('497182');
  await page.keyboard.press('End');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await expect(field).toHaveValue('4971');
  await field.fill('12 34-56 78');
  await expect(field).toHaveValue('123456');
});

test('files are chosen, dropped, refused and removed', async ({ page }) => {
  const drop = page.locator('neo-file-drop');
  const input = drop.locator('input');
  const file = (name: string, mimeType: string, size = 1300) => ({ name, mimeType, buffer: Buffer.alloc(size) });
  await input.setInputFiles([file('ground.pdf', 'application/pdf', 48_200), file('up.png', 'image/png')]);
  await expect(drop.getByRole('listitem')).toHaveText([/ground\.pdf\s*48\s*kB/, /up\.png\s*1\s*kB/]);
  const data = await page.evaluateHandle(() => {
    const all = new DataTransfer();
    all.items.add(new File(['x'], 'notes.txt', { type: 'text/plain' }));
    all.items.add(new File([new Uint8Array(2_000_001)], 'huge.pdf', { type: 'application/pdf' }));
    all.items.add(new File(['x'], 'garden.png', { type: 'image/png' }));
    return all;
  });
  await drop.locator('.drop').dispatchEvent('dragover', { dataTransfer: data });
  await expect(drop.locator('.over')).toBeVisible();
  await drop.locator('.drop').dispatchEvent('drop', { dataTransfer: data });
  await expect(drop.locator('.over')).toHaveCount(0);
  await expect(drop).toContainText('notes.txt is not the right kind of file');
  await expect(drop.getByRole('listitem')).toHaveCount(3);
  await drop.getByRole('button', { name: 'Remove ground.pdf' }).click();
  await complete(page);
  await send(page);
  await expect(page.locator('#out')).toContainText('"plans":"up.png,garden.png"');
});

test('chips, toggle and split buttons', async ({ page }) => {
  await page.getByRole('button', { name: 'Remove Offline' }).click();
  await expect(page.locator('neo-chip')).toHaveText(['Upstairs', 'Low battery']);
  const lock = page.getByRole('button', { name: 'Child lock' });
  await expect(lock).toHaveAttribute('aria-pressed', 'true');
  await lock.click();
  await expect(lock).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Space');
  await expect(lock).toHaveAttribute('aria-pressed', 'true');
  // The arrow does not save.
  await page.getByRole('button', { name: 'More ways to save' }).click();
  await page.getByRole('menuitem', { name: 'Save as a copy' }).click();
  await expect(page.locator('#out')).toHaveText('chose copy');
});

for (const theme of ['light', 'dark']) {
  test(`the choices are accessible and fit a phone, ${theme}`, async ({ page }) => {
    if (theme === 'dark') await page.getByRole('switch', { name: 'Dark theme' }).click();
    await page.waitForTimeout(400);
    const check = async () => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => `${node.target} ${node.failureSummary?.split('\n')[1]}`).join(' | ')}`)).toEqual([]);
    };
    await check();
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    for (const name of ['Device', 'Rooms', 'Rooms to heat', 'Sensor in']) {
      const field = page.getByRole('combobox', { name, exact: true });
      await field.click();
      const panel = page.locator('.panel:popover-open');
      await expect(panel).toHaveCSS('opacity', '1');
      const box = (await panel.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      await check();
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
    }
  });
}
