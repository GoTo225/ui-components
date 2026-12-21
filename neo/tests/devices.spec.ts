import { expect, test, type Locator, type Page } from '@playwright/test';

// The smart home devices that came after the first ones: cooktop, coffee maker, blender, faucet,
// shower, water filter, smoke alarms, fireplace, bed.

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/home.html');
});
test.afterEach(() => expect(errors).toEqual([]));

const last = (page: Page) => page.locator('#last');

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

test('a cooktop zone gets its heat on glass, which goes away once chosen', async ({ page }) => {
  const cooktop = page.locator('neo-cooktop');
  const zone = cooktop.getByRole('button', { name: 'Back left, Off' });
  await zone.click();
  await expect(zone).toHaveAttribute('aria-expanded', 'true');
  const picker = cooktop.getByRole('dialog', { name: 'Heat for Back left' });
  await picker.getByRole('radio', { name: '7' }).click();
  await expect(picker).toHaveCount(0);
  await expect(cooktop.getByRole('button', { name: 'Back left, Level 7' })).toBeFocused();
  await expect(last(page)).toHaveText('Cooktop: zones = Back left 7, Back right 6, Front left 0, Front right 3');
  await expect(cooktop).toContainText('3 zones on');

  // Keys can look around without closing it; Escape closes it.
  await cooktop.getByRole('button', { name: 'Front right, Level 3' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(cooktop.getByRole('dialog')).toBeVisible();
  await expect(cooktop.getByRole('button', { name: 'Front right, Level 4' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(cooktop.getByRole('dialog')).toHaveCount(0);
  await expect(cooktop.getByRole('button', { name: 'Front right, Level 4' })).toBeFocused();
});

test('the cooktop locks and unlocks only by holding', async ({ page }) => {
  const cooktop = page.locator('neo-cooktop');
  const hold = cooktop.getByRole('button', { name: 'Hold to lock' });
  await hold.click();
  await expect(cooktop).not.toHaveAttribute('locked');
  await hold.click({ delay: 900 });
  await expect(cooktop).toHaveAttribute('locked');
  await expect(cooktop.getByRole('button', { name: 'Back right, Level 6' })).toBeDisabled();
  await expect(cooktop).toContainText('Locked against children');
  const unhold = cooktop.getByRole('button', { name: 'Hold to unlock' });
  await unhold.focus();
  await page.keyboard.down('Space');
  await page.waitForTimeout(900);
  await page.keyboard.up('Space');
  await expect(cooktop).not.toHaveAttribute('locked');
});

test('coffee strength slides along the beans', async ({ page }) => {
  const brewer = page.locator('neo-brewer');
  const beans = brewer.getByRole('slider', { name: 'Strength' });
  await drag(page, beans, [.1, .5], [.98, .5]);
  await expect(beans).toHaveAttribute('aria-valuenow', '5');
  await expect(last(page)).toHaveText('Coffee maker: strength = 5');
  await beans.press('ArrowLeft');
  await expect(beans).toHaveAttribute('aria-valuetext', 'Strength 4 of 5');
  await brewer.getByRole('radio', { name: 'Espresso' }).click();
  await expect(brewer).toContainText('Espresso');
  await brewer.getByRole('button', { name: 'Brew' }).click();
  await expect(brewer).toHaveAttribute('brewing');
  await expect(brewer.getByRole('radio', { name: 'Mug' })).toBeDisabled();
});

test('the blender pulses only while held', async ({ page }) => {
  const mixer = page.locator('neo-mixer');
  const pulse = mixer.getByRole('button', { name: 'Hold to pulse' });
  await pulse.scrollIntoViewIfNeeded();
  const box = (await pulse.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(mixer).toHaveAttribute('pulsing');
  await expect(pulse).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.up();
  await expect(mixer).not.toHaveAttribute('pulsing');
  await mixer.getByRole('button', { name: 'Start Smoothie' }).click();
  await expect(mixer).toHaveAttribute('running');
  await expect(pulse).toBeDisabled();
});

test('the faucet pours an exact amount, and the shower is set by dragging', async ({ page }) => {
  const faucet = page.locator('neo-tap').first();
  await faucet.getByRole('radio', { name: '1 l' }).click();
  await expect(faucet).toContainText('Pours exactly 1 l, then stops');
  await faucet.getByRole('button', { name: 'Pour' }).click();
  await expect(faucet).toHaveAttribute('running');
  await expect(faucet.getByRole('radio', { name: '2 l' })).toBeDisabled();

  const shower = page.locator('neo-tap[kind=shower]');
  const column = shower.getByRole('slider', { name: 'Shower, Water at' });
  await drag(page, column, [.5, .6], [.5, 0]);
  await expect(column).toHaveAttribute('aria-valuenow', '45');
  await expect(last(page)).toHaveText('Shower: temperature = 45');
  await column.press('PageDown');
  await expect(column).toHaveAttribute('aria-valuetext', '43°');
  await shower.getByRole('button', { name: 'Turn on' }).click();
  await expect(shower).toHaveAttribute('running');
});

test('the water filter warns about salt and orders', async ({ page }) => {
  const filter = page.locator('neo-water-filter');
  await expect(filter.getByRole('img', { name: '62% of the filter left' })).toBeVisible();
  await expect(filter.getByRole('status')).toHaveText('Salt is low: add 10 kg this week');
  await filter.getByRole('switch', { name: 'Regenerate at night' }).click();
  await expect(last(page)).toHaveText('Water filter: regenerate = false');
  await filter.getByRole('button', { name: 'Order a filter' }).click();
  await expect(last(page)).toHaveText('Water filter: ordered');
});

test('smoke alarms test only by holding, and an alarm says where', async ({ page }) => {
  const smoke = page.locator('neo-smoke');
  const hold = smoke.getByRole('button', { name: 'Hold to test' });
  await hold.click();
  await expect(last(page)).not.toHaveText('Smoke alarms: testing');
  await hold.click({ delay: 900 });
  await expect(last(page)).toHaveText('Smoke alarms: testing');
  await expect(smoke).toContainText('Battery low');

  await smoke.evaluate((element: HTMLElement & { detectors: { state?: string }[] }) => {
    element.detectors = element.detectors.map((one, i) => (i === 1 ? { ...one, state: 'co' } : one));
  });
  await expect(smoke.getByRole('alert')).toContainText('Carbon monoxide: Hall');
  await expect(hold).toBeDisabled();
  await smoke.getByRole('button', { name: 'Hush' }).click();
  await expect(last(page)).toHaveText('Smoke alarms: hushed');
});

test('the fireplace lights by holding, and its flame is dragged', async ({ page }) => {
  const fire = page.locator('neo-fireplace');
  const light = fire.getByRole('button', { name: 'Hold to light' });
  await light.click();
  await expect(fire).not.toHaveAttribute('on');
  await light.click({ delay: 900 });
  await expect(fire).toHaveAttribute('on');
  const box = fire.getByRole('slider', { name: 'Fireplace, Flame' });
  await drag(page, box, [.5, .8], [.5, .02]);
  await expect(box).toHaveAttribute('aria-valuetext', 'Flame 5 of 5');
  await expect(last(page)).toHaveText('Fireplace: flame = 5');
  await box.press('ArrowDown');
  await expect(fire).toContainText('Flame 4 of 5');
  await fire.getByRole('radio', { name: '4 h' }).click();
  await expect(last(page)).toHaveText('Fireplace: timer = 4');
  await fire.getByRole('button', { name: 'Turn off' }).click();
  await expect(fire).not.toHaveAttribute('on');
});

test('the bed moves into a position and warms each side', async ({ page }) => {
  const bed = page.locator('neo-bed');
  await bed.getByRole('radio', { name: 'Zero G' }).click();
  await expect(last(page)).toHaveText('Bed: position = zero');
  await bed.getByRole('button', { name: 'Warmer, Left side' }).click();
  await expect(bed.getByRole('group', { name: 'Left side' })).toContainText('Warm 4');
  await expect(last(page)).toHaveText('Bed: sides = Left side 4, Right side 1');
  await bed.getByRole('button', { name: 'Cooler, Right side' }).click();
  await expect(bed.getByRole('group', { name: 'Right side' })).toContainText('Off');
  await expect(bed.getByRole('button', { name: 'Cooler, Right side' })).toBeDisabled();
  await bed.getByRole('switch', { name: 'Warm the bed before 22:30' }).click();
  await expect(last(page)).toHaveText('Bed: prewarm = false');
});

test.describe('with a finger', () => {
  test.use({ hasTouch: true });

  /** A real touch swipe, which the browser may also take for scrolling. Only Chromium lets a test send one. */
  async function swipe(page: Page, element: Locator, from: [number, number], to: [number, number]) {
    await element.scrollIntoViewIfNeeded();
    const box = (await element.boundingBox())!;
    const at = ([x, y]: [number, number]) => ({ x: box.x + box.width * x, y: box.y + box.height * y });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at(from)] });
    for (let i = 1; i <= 10; i++) {
      const point = at([from[0] + (to[0] - from[0]) * i / 10, from[1] + (to[1] - from[1]) * i / 10]);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  test('swipes set the heat, the strength, the water and the flame', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can send touches');
    const cooktop = page.locator('neo-cooktop');
    await cooktop.getByRole('button', { name: 'Back left, Off' }).tap();
    await swipe(page, cooktop.getByRole('radiogroup', { name: 'Heat for Back left' }), [.05, .5], [.75, .5]);
    await expect(cooktop.getByRole('button', { name: 'Back left, Level 7' })).toBeVisible();
    await expect(cooktop.getByRole('dialog')).toHaveCount(0);

    const beans = page.locator('neo-brewer').getByRole('slider', { name: 'Strength' });
    await swipe(page, beans, [.1, .5], [.95, .5]);
    await expect(beans).toHaveAttribute('aria-valuenow', '5');

    const column = page.locator('neo-tap[kind=shower]').getByRole('slider');
    await swipe(page, column, [.5, .5], [.5, 1.1]);
    await expect(column).toHaveAttribute('aria-valuenow', '30');

    const fire = page.locator('neo-fireplace').getByRole('slider');
    await swipe(page, fire, [.5, .6], [.5, .05]);
    await expect(fire).toHaveAttribute('aria-valuenow', '5');
  });
});

test.describe('more of the devices', () => {
  test('a multicooker chooses its programme and pressure, and lets steam out only by holding', async ({ page }) => {
    const cooker = page.locator('neo-cooker[kind=multicooker]');
    await cooker.getByRole('button', { name: 'Programme Pressure cook' }).click();
    await page.getByRole('menuitem', { name: 'Slow cook' }).click();
    await expect(last(page)).toHaveText('Multicooker: programme = slow');
    await cooker.getByRole('button', { name: 'More pressure' }).click();
    await expect(cooker.getByRole('group', { name: 'Pressure' })).toContainText('High');
    await expect(cooker.getByRole('button', { name: 'More pressure' })).toBeDisabled();
    await expect(last(page)).toHaveText('Multicooker: pressure = high');
    const vent = cooker.getByRole('button', { name: 'Let the steam out' });
    await vent.click();
    await expect(last(page)).not.toHaveText('Multicooker: letting the steam out');
    await vent.click({ delay: 900 });
    await expect(last(page)).toHaveText('Multicooker: letting the steam out');
  });

  test('a soundbar chooses its source and sound', async ({ page }) => {
    const media = page.locator('neo-media[icon=tv]');
    await media.getByRole('button', { name: 'Source TV' }).click();
    await page.getByRole('menuitem', { name: 'Game console' }).click();
    await expect(last(page)).toHaveText('Living room soundbar: source = hdmi1');
    await media.getByRole('radio', { name: 'Night' }).click();
    await expect(last(page)).toHaveText('Living room soundbar: sound = night');
    await media.getByRole('switch', { name: 'Louder voices' }).click();
    await expect(last(page)).toHaveText('Living room soundbar: voice = false');
  });

  test('pergola louvres are dragged sideways', async ({ page }) => {
    const pergola = page.locator('neo-cover[kind=pergola]').getByRole('slider', { name: 'Pergola' });
    await drag(page, pergola, [.5, .5], [-.1, .5]);
    await expect(pergola).toHaveAttribute('aria-valuetext', 'Open');
    await pergola.press('End');
    await expect(pergola).toHaveAttribute('aria-valuetext', 'Closed');
  });

  test('a closet closes only while held, and opens with a tap', async ({ page }) => {
    const closet = page.locator('neo-cover[kind=closet]');
    const shut = closet.getByRole('button', { name: 'Hold to close' });
    await shut.scrollIntoViewIfNeeded();
    const box = (await shut.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(closet).toHaveAttribute('closing');
    await expect(closet).toContainText('Closing');
    await page.mouse.up();
    await expect(closet).not.toHaveAttribute('closing');
    await expect(last(page)).toHaveText('Bedroom closet: closing = false');

    const drawer = page.locator('neo-cover[kind=drawer]');
    await expect(drawer).toContainText('Closed');
    await drawer.getByRole('button', { name: 'Open' }).click();
    await expect(last(page)).toHaveText('Desk drawer: closed = 0');
    await expect(drawer.getByRole('button', { name: 'Hold to close' })).toBeVisible();
  });

  test('an air freshener chooses its level', async ({ page }) => {
    const tile = page.locator('neo-level-tile');
    await tile.getByRole('radio', { name: 'Strong' }).click();
    await expect(last(page)).toHaveText('Hall air freshener: level = strong');
    await expect(tile).toContainText('Strong');
  });
});
