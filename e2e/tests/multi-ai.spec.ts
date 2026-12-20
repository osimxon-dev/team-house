import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('a Codex worker accepts team chat and offers its manual team prompt', async ({ launch, profile }, info) => {
  const { page } = await launch();
  await dismissWelcome(page);
  await page.locator('#btn-add').click();
  const add = page.locator('#add-dialog');
  await add.locator('[name=provider]').selectOption('codex');
  await add.locator('[name=name]').fill('Ada');
  await add.locator('[name=folder]').fill(profile.root);
  await add.locator('button[type=submit]').click();
  await expect(page.getByRole('button', { name: 'Copy team prompt' })).toBeVisible();
  const result = await page.evaluate(async () => {
    const api = window.teamhouse!.agents;
    const workers = await api.invoke('agents.list', {});
    if (!workers.ok || !workers.data[0]) throw new Error('worker not found');
    return {
      worker: workers.data[0],
      message: await api.invoke('chat.send', { to: workers.data[0].id, text: 'Check build', mode: 'chat' }),
    };
  });
  expect(result).toMatchObject({ worker: { provider: 'codex', teamTools: true }, message: { ok: true } });
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: info.outputPath(`multi-${width}.png`) });
  }
});
