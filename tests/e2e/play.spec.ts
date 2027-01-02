import { test, expect, type Page } from '@playwright/test';
import { newProfile } from './helpers';

/** Play Meadow in the released build, at phone size. Every game is played to its end by pressing its own `solve` list. */
test.use({ viewport: { width: 390, height: 844 } });
const GAMES = ['bridge', 'pairs', 'baskets', 'sling', 'train', 'path', 'post', 'mirror', 'drums', 'machine', 'slide', 'hide'];
const at = async (page: Page, step: number) => { await page.waitForFunction((n) => (window as never as { __playRound?: { step: number } }).__playRound?.step === n, step); return page.evaluate(() => (window as never as { __playRound: { solve: string[] } }).__playRound.solve); };

for (const half of [GAMES.slice(0, 6), GAMES.slice(6)]) test(`every game to the end: ${half.join(', ')}`, async ({ page }) => {
  await newProfile(page);
  await page.getByTestId('play-meadow').click();
  for (const g of half) {
    await page.getByTestId(`play-${g}`).click();
    for (let i = 0; ; i++) {
      for (const id of await at(page, i)) await page.getByTestId(id).click();
      await expect(page.getByTestId('play-say'), `${g} ${i}`).toHaveClass(/good/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), g).toBeLessThanOrEqual(0);
      await page.getByTestId('play-next').click();
      if (await page.getByTestId('play-over').count()) break;
    }
    await expect(page.getByTestId('play-over').locator('.pg-stars .on')).toHaveCount(3);
    await page.getByTestId('play-more').click();
    await expect(page.getByTestId(`play-${g}`).locator('.pg-stars .on')).toHaveCount(3);
  }
});

test('a shaky double tap does no harm, and a slip is gone with the next move', async ({ page }) => {
  await newProfile(page);
  await page.goto('/?e2e&playseed=1');
  await page.getByTestId('continue').click();
  await page.getByTestId('play-meadow').click();
  await page.getByTestId('play-bridge').click();
  const solve = await at(page, 0);
  // the plank stays where it was laid
  await page.getByTestId(solve[0]).dblclick();
  await expect(page.getByTestId(solve[0])).toHaveAttribute('aria-pressed', 'true');
  // a plank that is too long says so; taking one back clears the words
  for (let i = 0; i < 5; i++) { const p = page.getByTestId(`plank-${i}`); if (!solve.includes(`plank-${i}`)) await p.click(); if (await page.locator('.pg-say.slip').count()) break; }
  await expect(page.getByTestId('play-say')).toHaveClass(/slip/);
  await page.waitForTimeout(450);
  await page.getByTestId(solve[0]).click();
  await expect(page.getByTestId('play-say')).toHaveClass(/empty/);
  while (await page.locator('.pg-stack [aria-pressed="true"]').count()) { await page.locator('.pg-stack [aria-pressed="true"]').first().click(); await page.waitForTimeout(450); }
  for (const id of solve) { await page.waitForTimeout(450); await page.getByTestId(id).click(); }
  // Hint stands where Next was: the second tap of a double tap must not ask for it
  await page.getByTestId('play-next').dblclick();
  await at(page, 1);
  await expect(page.getByTestId('play-say')).toHaveClass(/empty/);
});
