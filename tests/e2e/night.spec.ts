import { test, expect, type Page } from '@playwright/test';
import { finishOnboarding, passGate } from './helpers';

/** Night Hive (the grown-ups' mode) at phone size. */
async function openHive(page: Page) {
  await page.goto('/?e2e');
  await page.getByTestId('night-entry').click();
  await passGate(page);
  await expect(page.getByTestId('night-home')).toBeVisible();
}
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

async function key(page: Page, n: number | string) { for (const d of String(n)) await page.getByTestId(`n-key-${d}`).click(); }
const asked = async (page: Page, id = 'run-question') => Number(await page.getByTestId(id).getAttribute('data-answer'));
/** a wrong number of the same length */
const slip = (a: number) => (a % 10 === 9 ? a - 1 : a + 1);
async function solveComb(page: Page) {
  for (let i = 0; i < 8 && !(await page.getByTestId('comb-won').count()); i++) {
    await page.getByTestId('comb-hint').click();
    await page.locator('[data-hint]').click();
  }
  await expect(page.getByTestId('comb-won')).toBeVisible();
}

test('the grown-up question guards it, it needs no child profile, and "back" goes to the front page', async ({ page }) => {
  await page.goto('/?e2e');
  await page.getByTestId('night-entry').click();
  await expect(page.getByTestId('night-home')).toHaveCount(0);
  await page.getByTestId('gate-cancel').click();
  await expect(page.getByTestId('play')).toBeVisible();
  await openHive(page);
  await noSideScroll(page);
  await page.getByTestId('back').click();
  await expect(page.getByTestId('play')).toBeVisible();
  // the gate is closed again
  await page.getByTestId('night-entry').click();
  await expect(page.getByTestId('parent-gate')).toBeVisible();
});

test('Sixty Seconds: a whole minute, time away costs nothing, and the best result is kept', async ({ page }) => {
  await page.clock.install();
  await openHive(page);
  await page.getByTestId('night-sprint').click();
  await page.getByTestId('night-start').click();
  await key(page, slip(await asked(page))); // a slip keeps the question, for one point
  await key(page, await asked(page));
  await expect(page.getByTestId('run-score')).toHaveText('1 point');
  for (let i = 0; i < 4; i++) await key(page, await asked(page));
  await page.getByTestId('run-pass').click();
  // the phone was put away for ten minutes
  const clock = async () => Number(await page.getByTestId('run-clock').textContent());
  const before = await clock();
  await page.clock.fastForward('10:00');
  expect(before - await clock()).toBeLessThanOrEqual(3);
  await page.clock.runFor(61_000);
  await expect(page.getByTestId('night-result')).toBeVisible();
  const n = Number(await page.getByTestId('night-score').getAttribute('data-n'));
  expect(n).toBeGreaterThan(8);
  await expect(page.getByTestId('night-new-best')).toBeVisible();
  await noSideScroll(page);
  await page.waitForTimeout(100);
  await openHive(page);
  await expect(page.getByTestId('night-sprint-news')).toContainText(String(n));
  await expect(page.getByTestId('night-days')).toContainText('1 day');
});

test('The Long Climb: a slip shows the right answer, the third one ends it', async ({ page }) => {
  await openHive(page);
  await page.getByTestId('night-climb').click();
  await page.getByTestId('night-start').click();
  for (let i = 0; i < 4; i++) await page.keyboard.type(String(await asked(page)));
  for (let left = 2; left >= 0; left--) {
    const a = await asked(page);
    await key(page, slip(a));
    await expect(page.getByTestId('run-question')).toContainText(String(a));
    await expect(page.getByTestId('run-lives')).toHaveAttribute('data-n', String(left));
    await page.getByTestId('run-go-on').click();
  }
  await expect(page.getByTestId('night-score')).toHaveAttribute('data-n', '4');
  // Escape (Android back) during a run ends it and keeps the result
  await page.getByTestId('night-again').click();
  await key(page, await asked(page));
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('night-score')).toHaveAttribute('data-n', '1');
  await page.getByTestId('night-done').click();
  await expect(page.getByTestId('night-climb-news')).toContainText('4');
});

test('Comb Path: three combs a day, kept after a restart, then as many as you like', async ({ page }) => {
  await openHive(page);
  await page.getByTestId('night-path').click();
  const start = await page.getByTestId('comb-now').textContent();
  await page.locator('.nh-cell.open').first().click();
  await expect(page.getByTestId('comb-now')).not.toHaveText(start!);
  await page.getByTestId('comb-undo').click();
  await expect(page.getByTestId('comb-now')).toHaveText(start!);
  for (let i = 0; i < 3; i++) {
    await solveComb(page);
    await expect(page.getByTestId('comb-now')).toHaveText((await page.getByTestId('comb-goal').textContent())!);
    await expect(page.locator('.nh-chips [data-done]')).toHaveCount(i + 1);
    if (i < 2) await page.getByTestId('comb-next').click();
  }
  await page.getByTestId('comb-another').click();
  await solveComb(page);
  await noSideScroll(page);
  await openHive(page);
  await expect(page.getByTestId('night-path-news')).toContainText('3 of 3');
});

test('Close Enough: eight estimates, near ones count', async ({ page }) => {
  await openHive(page);
  await page.getByTestId('night-guess').click();
  await page.getByTestId('night-start').click();
  for (let i = 0; i < 8; i++) {
    const a = await asked(page, 'guess-question');
    await key(page, i === 0 ? a * 2 : a);
    await page.getByTestId('guess-check').click();
    await expect(page.getByTestId('guess-shown')).toHaveAttribute('data-points', i === 0 ? '0' : '3');
    await noSideScroll(page);
    await page.getByTestId('guess-next').click();
  }
  await expect(page.getByTestId('night-score')).toHaveAttribute('data-n', '21');
});

test('a child’s garden is not touched, and Tamil fits a very narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/?e2e');
  await page.getByTestId('play').click();
  await page.getByTestId('nickname').fill('Ila');
  await page.getByTestId('create-profile').click();
  await finishOnboarding(page);
  const child = () => page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((r) => { const q = indexedDB.open('mathbee-coach', 1); q.onsuccess = () => r(q.result); });
    const raw = await new Promise<string>((r) => { const q = db.transaction('kv').objectStore('kv').get('app'); q.onsuccess = () => r(q.result as string); });
    db.close();
    return JSON.stringify((JSON.parse(raw) as { profiles: unknown }).profiles);
  });
  // a restart fills in missing default settings, so compare from a save made after one
  await page.goto('/?e2e');
  await page.locator('.music-toggle, [aria-pressed]').first().click();
  await page.waitForTimeout(300);
  const before = await child();
  expect(before).toContain('Ila');
  await openHive(page);
  await page.getByTestId('night-lang').click();
  await noSideScroll(page);
  await page.getByTestId('night-path').click();
  await solveComb(page);
  await noSideScroll(page);
  await page.getByTestId('back').click();
  for (const id of ['sprint', 'climb']) {
    await page.getByTestId(`night-${id}`).click();
    await noSideScroll(page);
    await page.getByTestId('night-start').click();
    await key(page, await asked(page));
    await noSideScroll(page);
    await page.getByTestId('back').click();
    await page.getByTestId('night-done').click();
  }
  await page.waitForTimeout(300);
  expect(await child()).toBe(before);
  // the child's own front page stays in the child's language
  await page.getByTestId('back').click();
  await expect(page.getByTestId('continue')).toContainText('Ila');
  await expect(page.locator('body')).not.toHaveClass(/night/);
});
