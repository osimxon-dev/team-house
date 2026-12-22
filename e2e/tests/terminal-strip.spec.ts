import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('the Terminal tab says what to do, and switches between workers', async ({ launch, profile }) => {
  const { page } = await launch();
  await dismissWelcome(page);
  await page.locator('#view-terminal').click();
  await expect(page.locator('#terminal-empty')).toContainText('No workers yet');
  await page.evaluate(async (projectPath) => {
    for (const name of ['Ada', 'Bo']) {
      const result = await window.teamhouse!.agents.invoke('agent.spawn', { projectPath, provider: 'codex', name });
      if (!result.ok) throw new Error(result.error.message);
    }
  }, profile.root);
  await expect(page.locator('#terminal-empty')).toContainText('Choose a worker');
  const strip = page.getByRole('group', { name: 'Workers' });
  for (const name of ['Ada', 'Bo']) {
    await strip.getByRole('button', { name }).click();
    await expect(page.locator('[data-term-title]')).toContainText(name);
    await expect(strip.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true');
  }
  await expect(page.locator('#terminal-empty')).toBeHidden();
});
