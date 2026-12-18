import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

interface Entry { id: string; type: 'story' | 'docs' }

// The theme arrives after the first picture, and colours fade over. Half-way they are neither one nor the other,
// and nobody reads them. Without motion there is no fade, so only the finished colours are checked.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

// In parts, so that each stays within its time however many stories there are.
const PARTS = 4;

for (const theme of ['Light', 'Dark']) for (let part = 0; part < PARTS; part++) {
  test(`every story renders and is accessible, ${theme.toLowerCase()}, part ${part + 1} of ${PARTS}`, async ({ page, request }) => {
    test.setTimeout(120_000);
    const { entries } = (await (await request.get('/index.json')).json()) as { entries: Record<string, Entry> };
    const stories = Object.values(entries).filter((entry) => entry.type === 'story').filter((_, i) => i % PARTS === part);
    expect(stories.length).toBeGreaterThan(7);
    const errors: string[] = [];
    await page.addInitScript(() => window.addEventListener('error', (event) => console.error(event.message)));
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });

    for (const { id } of stories) {
      await test.step(id, async () => {
        // Storybook's own accessibility check would run at the same time, with the same axe, and they disturb each other.
        await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};a11y.manual:!true`);
        const component = page.locator('#storybook-root').locator('neo-button, neo-toggle-button, neo-split-button, neo-chip, neo-switch, neo-checkbox, neo-menu, neo-board, form, div[style] > *').first();
        await expect(component).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme.toLowerCase());
        const trigger = page.locator('#storybook-root neo-menu [slot=trigger]').first();
        if (await trigger.count() && await trigger.isEnabled()) {
          await trigger.click();
          await expect(page.getByRole('menu').first()).toHaveCSS('opacity', '1');
        }
        const { violations } = await new AxeBuilder({ page }).include('#storybook-root').disableRules(['region', 'page-has-heading-one']).analyze();
        expect.soft(violations.map(({ id: rule, nodes }) => `${id}: ${rule} ${nodes.map((node) => `${node.html.slice(0, 120)} ${node.failureSummary?.split('\n')[1] ?? ''}`).join(' | ')}`)).toEqual([]);
      });
    }
    expect(errors).toEqual([]);
  });
}

test('the docs list properties, events and slots', async ({ page }, { project }) => {
  await page.goto('/iframe.html?id=menu--docs&viewMode=docs');
  const table = page.locator('.docblock-argstable').first();
  const event = project.name.startsWith('react') ? 'onSelect' : 'neoSelect';
  for (const text of ['Which side of the trigger it lines up with.', event, 'The button that opens the menu']) await expect(table).toContainText(text);
});

test('a form holds its state in the framework, and is checked there', async ({ page }) => {
  await page.goto('/iframe.html?id=forms-in-a-form--in-a-form&viewMode=story');
  const save = page.getByRole('button', { name: 'Save' });
  const sent = page.locator('output');
  const room = page.getByRole('textbox', { name: 'Room name' });
  await expect(room).toBeVisible();
  await save.click();
  await expect(sent).toHaveText(/^not (sent|valid: room required, hub required)$/);
  await room.fill('Study');
  await page.getByRole('button', { name: 'One more' }).click();
  await page.getByRole('combobox', { name: 'Hub' }).click();
  await page.getByRole('listbox').getByRole('option', { name: 'Cellar' }).click();
  await page.getByRole('checkbox', { name: 'I am sure' }).click();
  await save.click();
  await expect(sent).toHaveText('{"room":"Study","count":3,"hub":"Cellar","sure":true}');
});
