import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

interface Entry { id: string; type: 'story' | 'docs' }

for (const theme of ['Light', 'Dark']) {
  test(`every story renders and is accessible, ${theme.toLowerCase()}`, async ({ page, request }) => {
    test.setTimeout(120_000);
    const { entries } = (await (await request.get('/index.json')).json()) as { entries: Record<string, Entry> };
    const stories = Object.values(entries).filter((entry) => entry.type === 'story');
    expect(stories.length).toBeGreaterThan(7);
    const errors: string[] = [];
    await page.addInitScript(() => window.addEventListener('error', (event) => console.error(event.message)));
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });

    for (const { id } of stories) {
      await test.step(id, async () => {
        await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`);
        const component = page.locator('#storybook-root').locator('neo-button, neo-switch, neo-menu, neo-board, div[style] > *').first();
        await expect(component).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme.toLowerCase());
        const trigger = page.locator('#storybook-root neo-menu [slot=trigger]').first();
        if (await trigger.count() && await trigger.isEnabled()) {
          await trigger.click();
          await expect(page.getByRole('menu').first()).toHaveCSS('opacity', '1');
        }
        const { violations } = await new AxeBuilder({ page }).include('#storybook-root').disableRules(['region', 'page-has-heading-one']).analyze();
        expect.soft(violations.map(({ id: rule, nodes }) => `${id}: ${rule} ${nodes.map((node) => node.html.slice(0, 120)).join(' | ')}`)).toEqual([]);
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
