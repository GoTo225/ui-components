import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/form.html');
});
test.afterEach(() => expect(errors).toEqual([]));

const box = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true });
const send = (page: Page) => page.getByRole('button', { name: 'Save' }).click();
const out = (page: Page) => page.locator('#out');
const option = (page: Page, name: string) => page.getByRole('listbox').getByRole('option', { name, exact: true }); // not the ones of the native control

async function fillRequired(page: Page) {
  await box(page, 'Room name').fill('Study');
  await page.locator('neo-select[name=hub]').evaluate((element) => { (element as HTMLElement & { value: string }).value = 'Hall'; });
  await page.getByRole('radio', { name: 'Eco' }).click();
  await page.getByRole('checkbox', { name: 'I accept the terms' }).click();
}

test('the form waits for what is required, then sends every value', async ({ page }) => {
  await send(page);
  await expect(box(page, 'Room name')).toBeFocused();
  await expect(out(page)).toHaveText('not sent');
  await fillRequired(page);
  await send(page);
  await expect(out(page)).toContainText('{');
  expect(JSON.parse((await out(page).textContent())!)).toEqual({
    room: 'Study', mail: 'mira@haus.example', host: 'haus', price: '0.31', owner: 'Mira Kern', phone: '', street: 'Lindenweg 4', floor: '', secret: '',
    unit: 'c', hub: 'Hall', profile: 'Eco', days: 'week', radiators: '4', note: 'The meter is behind the coats.', terms: 'yes',
  });
});

test('Enter sends the form, and reset brings the starting values back', async ({ page }) => {
  await fillRequired(page);
  await box(page, 'Owner').fill('Noa');
  await box(page, 'Owner').press('Enter');
  await expect(out(page)).toContainText('"owner":"Noa"');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(box(page, 'Owner')).toHaveValue('Mira Kern');
  await expect(box(page, 'Room name')).toHaveValue('');
  await expect(page.getByRole('radio', { name: 'Eco' })).not.toBeChecked();
  await expect(page.getByRole('spinbutton', { name: 'Radiators' })).toHaveValue('4');
  await expect(page.locator('neo-field[name=room]')).not.toContainText('Enter a room name');
});

test('a field complains when it is left, not before, and stops once it is right', async ({ page }) => {
  const mail = box(page, 'Alert email');
  const field = page.locator('neo-field[name=mail]');
  await mail.fill('mira@');
  await expect(field).toContainText('Only for alarms');
  await mail.blur();
  await expect(mail).toHaveAttribute('aria-invalid', 'true');
  await expect(field).not.toContainText('Only for alarms');
  await mail.pressSequentially('haus.example');
  await expect(mail).not.toHaveAttribute('aria-invalid', 'true');
  await expect(field).toContainText('Only for alarms');
  // Our own words, where the app gave some.
  await box(page, 'Price').fill('cheap');
  await box(page, 'Price').blur();
  await expect(page.locator('neo-field[name=price]')).toContainText('Enter a price such as 0.31');
});

test('an error from the app shows at once, and a rule of the app holds the form back', async ({ page }) => {
  const field = page.locator('neo-field[name=room]');
  await field.evaluate((element) => { (element as HTMLElement & { error: string }).error = 'There is a study already'; });
  await expect(field).toContainText('There is a study already');
  await fillRequired(page);
  await field.evaluate((element) => {
    const it = element as HTMLElement & { error: string; setCustomValidity(text: string): void };
    it.error = '';
    it.setCustomValidity('Not this one');
  });
  await send(page);
  await expect(out(page)).toHaveText('not sent');
  await field.evaluate((element) => (element as HTMLElement & { setCustomValidity(text: string): void }).setCustomValidity(''));
  await send(page);
  await expect(out(page)).toContainText('{');
});

test('the caret stays where the user types', async ({ page }) => {
  const owner = box(page, 'Owner');
  await owner.focus();
  await owner.press('Home');
  await owner.pressSequentially('Dr ');
  await expect(owner).toHaveValue('Dr Mira Kern');
});

test('a floating label makes room, a search is cleared', async ({ page }) => {
  const phone = page.locator('neo-field[name=phone]');
  const label = phone.getByText('Phone', { exact: true });
  const before = (await label.boundingBox())!.y;
  await box(page, 'Phone').focus();
  await expect.poll(async () => (await label.boundingBox())!.y).toBeLessThan(before - 15);
  const find = page.getByRole('searchbox', { name: 'Search devices' });
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(find).toHaveValue('');
  await expect(find).toBeFocused();
  await expect(page.getByRole('button', { name: 'Clear' })).toBeHidden();
});

test('a password can be looked at, and says how strong it is', async ({ page }) => {
  const field = page.locator('neo-password');
  const input = field.locator('input');
  for (const [text, words] of [['lamp', 'Weak'], ['aaaaaaaaaaaa', 'Weak'], ['lamp-moss', 'Fair'], ['lamp-moss-dawn', 'Good'], ['lamp-Moss-dawn-42', 'Strong']] as const) {
    await input.fill(text);
    await expect(field).toContainText(words);
  }
  await expect(input).toHaveAttribute('type', 'password');
  await field.getByRole('button', { name: 'Show password' }).click();
  await expect(input).toHaveAttribute('type', 'text');
  await expect(input).toHaveValue('lamp-Moss-dawn-42');
});

test('a number is typed or stepped, within its limits', async ({ page }) => {
  const number = page.getByRole('spinbutton', { name: 'Radiators' });
  const more = page.getByRole('button', { name: 'One more' });
  await more.click();
  await expect(number).toHaveValue('5');
  await number.press('ArrowUp');
  await expect(page.locator('neo-number')).toHaveJSProperty('value', 6);
  await number.fill('12');
  await expect(more).toBeDisabled();
  await number.fill('40');
  await number.blur();
  await expect(number).toHaveAttribute('aria-invalid', 'true');
  await number.fill('');
  await expect(page.locator('neo-number')).toHaveJSProperty('value', undefined);
  await page.getByRole('button', { name: 'One less' }).click();
  await expect(number).toHaveValue('1');
});

test('a select opens its own list for mouse and keys', async ({ page }) => {
  const unit = page.getByRole('combobox', { name: 'Unit' });
  const field = page.locator('neo-select[name=unit]');
  await field.evaluate((element) => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    for (const type of ['input', 'change']) element.addEventListener(type, () => seen.push(`${type} ${(element as HTMLElement & { value: string }).value}`));
  });
  await unit.click();
  await expect(option(page, 'Celsius')).toBeFocused();
  await option(page, 'Fahrenheit').click();
  await expect(unit).toHaveValue('f');
  await expect(unit).toBeFocused();
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual(['input f', 'change f']);
  // A second press closes it again.
  await unit.click();
  await expect(option(page, 'Kelvin')).toBeVisible();
  await unit.click();
  await expect(option(page, 'Kelvin')).toBeHidden();
  await unit.press('ArrowDown');
  await page.keyboard.press('k');
  await expect(option(page, 'Kelvin')).toBeFocused();
  // The last one is disabled, so it stays.
  await page.keyboard.press('ArrowDown');
  await expect(option(page, 'Kelvin')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(unit).toHaveValue('k');
  await unit.press('Space');
  await page.keyboard.press('Home');
  await page.keyboard.press('Escape');
  await expect(option(page, 'Celsius')).toBeHidden();
  await expect(unit).toHaveValue('k');
  await expect(unit).toBeFocused();
});

test('a select keeps a value that arrives before its options', async ({ page }) => {
  const field = page.locator('neo-select[name=hub]');
  await field.evaluate((element) => {
    const it = element as HTMLElement & { value: string; options: string[] };
    it.value = 'Attic';
    it.options = ['Hall', 'Attic'];
  });
  await expect(page.getByRole('combobox', { name: 'Hub' })).toHaveValue('Attic');
});

test('radios move with the arrows, a checkbox can be in between', async ({ page }) => {
  await page.getByRole('radio', { name: 'Comfort' }).click();
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('radio', { name: 'Away' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Away' })).toBeFocused();
  const all = page.getByRole('checkbox', { name: 'All days' });
  await expect(all).toHaveAttribute('aria-checked', 'mixed');
  await all.click();
  await expect(all).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('checkbox', { name: 'Weekends' })).toBeChecked();
  await page.keyboard.press('Space');
  await expect(page.getByRole('checkbox', { name: 'Weekdays' })).not.toBeChecked();
});

test('a fieldset turns everything in it off', async ({ page }) => {
  await page.evaluate(() => {
    const set = document.createElement('fieldset');
    const columns = document.querySelector('.columns')!;
    columns.replaceWith(set);
    set.append(columns);
    set.disabled = true;
  });
  await expect(box(page, 'Room name')).toBeDisabled();
  await expect(page.getByRole('combobox', { name: 'Hub' })).toBeDisabled();
  await expect(page.getByRole('radio', { name: 'Eco' })).toBeDisabled();
  await expect(page.getByRole('spinbutton', { name: 'Radiators' })).toBeDisabled();
});

test('the number of a slider stands still while it changes', async ({ page }) => {
  const seen = await page.evaluate(async () => {
    const slider = Object.assign(document.createElement('neo-slider'), { label: 'Temperature', min: 16, max: 26, step: 0.5, unit: '°', value: 21 }) as HTMLElement & { value: number; updateComplete: Promise<unknown> };
    document.querySelector('.fields')!.append(slider);
    const all: { text: string; left: number }[] = [];
    for (const value of [20, 20.5, 21, 21.5]) {
      slider.value = value;
      await slider.updateComplete;
      const number = slider.shadowRoot!.querySelector('.head b')!;
      all.push({ text: number.textContent!, left: Math.round(number.getBoundingClientRect().left) });
    }
    return all;
  });
  expect(seen.map((one) => one.text)).toEqual(['20.0°', '20.5°', '21.0°', '21.5°']);
  expect(new Set(seen.map((one) => one.left)).size).toBe(1);
});

test('a button group turns into a drop while it is held, and chooses when let go', async ({ page }) => {
  await page.evaluate(() => {
    const group = Object.assign(document.createElement('neo-segmented'), { label: 'Alarm', value: 'home', options: ['off', 'home', 'away', { value: 'never', label: 'never', disabled: true }] });
    document.querySelector('.fields')!.prepend(group);
    const seen: string[] = [];
    Object.assign(window, { seen });
    for (const type of ['input', 'change']) group.addEventListener(type, () => seen.push(`${type} ${group.value}`));
  });
  const seen = () => page.evaluate(() => (window as unknown as { seen: string[] }).seen);
  const group = page.locator('neo-segmented');
  const radio = (name: string) => group.getByRole('radio', { name });
  const middle = async (name: string) => { const box = (await radio(name).boundingBox())!; return [box.x + box.width / 2, box.y + box.height / 2] as const; };
  await page.mouse.move(...await middle('home'));
  await page.mouse.down();
  await expect(group.locator('.held')).toBeVisible();
  // Across "off" without switching anything off.
  await page.mouse.move(...await middle('off'), { steps: 4 });
  await expect(radio('off')).toHaveClass('now');
  await page.mouse.move(...await middle('away'), { steps: 8 });
  await page.mouse.move(...await middle('never'), { steps: 4 });
  expect(await seen()).toEqual([]);
  await expect(radio('home')).toBeChecked();
  await page.mouse.up();
  await expect(radio('away')).toBeChecked();
  await expect(group.locator('.held')).toHaveCount(0);
  expect(await seen()).toEqual(['input away', 'change away']);
  // Scrolling the page takes the finger away: nothing happens.
  await page.mouse.move(...await middle('off'));
  await page.mouse.down();
  await group.locator('.track').dispatchEvent('pointercancel');
  await page.mouse.up();
  await expect(radio('away')).toBeChecked();
  // A short tap and the keys still work.
  await radio('off').click();
  await page.keyboard.press('ArrowRight');
  await expect(radio('home')).toBeChecked();
  await expect(radio('home')).toBeFocused();
  expect((await seen()).slice(2)).toEqual(['input off', 'change off', 'input home', 'change home']);
});

test('with icon-only it is a button group of squares, with the same drop', async ({ page }) => {
  await page.evaluate(() => {
    const group = Object.assign(document.createElement('neo-segmented'), { label: 'Text alignment', value: 'left', iconOnly: true,
      options: [{ value: 'left', label: 'Align left', icon: 'align-left' }, { value: 'center', label: 'Align centre', icon: 'align-center' }, { value: 'right', label: 'Align right', icon: 'align-right' }] });
    document.querySelector('.fields')!.prepend(group);
  });
  const group = page.locator('neo-segmented[icon-only]');
  const radio = (name: string) => group.getByRole('radio', { name });
  // Named by their labels, which are not shown.
  await expect(radio('Align left')).toBeChecked();
  await expect(group).not.toContainText('Align');
  // As wide as its three squares, not the whole row.
  const width = (await group.boundingBox())!.width;
  expect(width).toBeLessThan(200);
  for (const name of ['Align left', 'Align centre', 'Align right']) expect(Math.round((await radio(name).boundingBox())!.width)).toBe(52);
  const middle = async (name: string) => { const box = (await radio(name).boundingBox())!; return [box.x + box.width / 2, box.y + box.height / 2] as const; };
  await page.mouse.move(...await middle('Align left'));
  await page.mouse.down();
  await expect(group.locator('.held')).toBeVisible();
  await page.mouse.move(...await middle('Align right'), { steps: 6 });
  await page.mouse.up();
  await expect(radio('Align right')).toBeChecked();
  await expect(group.locator('.held')).toHaveCount(0);
});

for (const theme of ['light', 'dark']) {
  test(`the form is accessible and fits a phone, ${theme}`, async ({ page }) => {
    if (theme === 'dark') await page.getByRole('switch', { name: 'Dark theme' }).click();
    // With its complaints showing.
    await box(page, 'Room name').fill('x');
    await box(page, 'Room name').fill('');
    await page.getByRole('radio', { name: 'Comfort' }).focus();
    await page.waitForTimeout(400);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => `${node.target} ${node.failureSummary?.split('\n')[1]}`).join(' | ')}`)).toEqual([]);
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}
