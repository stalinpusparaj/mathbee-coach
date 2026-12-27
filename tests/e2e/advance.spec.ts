import { test, expect, type Page } from '@playwright/test';
import { answerCurrent, current, finishOnboarding, openParent } from './helpers';

/** Honey Academy (Advance tier) flows at phone size. */
async function advanceProfile(page: Page) {
  await page.goto('/?e2e');
  await page.getByTestId('play').click();
  await page.getByTestId('nickname').fill('Ila');
  await page.getByTestId('tier-advance').click();
  await page.getByTestId('create-profile').click();
  await finishOnboarding(page);
  await expect(page.getByTestId('category-list')).toBeVisible();
}

async function practise(page: Page, cat: string, stage: string) {
  await page.getByTestId(`cat-${cat}`).click();
  await page.getByTestId(`practise-${stage}`).click();
  await expect(page.getByTestId('session')).toBeVisible();
}

/** Answer until a question of this template shows (or the practice ends). */
async function until(page: Page, templateId: string): Promise<boolean> {
  for (let i = 0; i < 8; i++) {
    if (await page.getByTestId('results').count()) return false;
    if ((await current(page)).templateId === templateId && !(await page.locator('.chip.plain').count())) return true;
    await answerCurrent(page);
    await page.getByTestId('next').click();
    await page.waitForTimeout(150);
  }
  return false;
}

const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test('the first level plays from the garden to its blooms, and only Advance worlds show', async ({ page }) => {
  await advanceProfile(page);
  await expect(page.getByTestId('cat-A01')).toBeVisible();
  await expect(page.getByTestId('cat-C01')).toHaveCount(0);
  await page.getByTestId('adventure-btn').click();
  await expect(page.getByTestId('adv-world-a1')).toBeVisible();
  await expect(page.getByTestId('adv-world-w1')).toHaveCount(0);
  await page.getByTestId('adv-world-a1').click();
  await page.getByTestId('level-a1-01').click();
  await page.getByRole('button', { name: /let.s go/i }).click();
  for (let i = 0; i < 5; i++) {
    await noSideScroll(page);
    await answerCurrent(page);
    await expect(page.getByTestId('feedback')).toHaveClass(/good/);
    await page.getByTestId('next').click();
  }
  await expect(page.getByTestId('level-results')).toBeVisible();
});

test('carrying is an action: pour, get a gentle word, seal ten, then write the total', async ({ page }) => {
  await advanceProfile(page);
  await practise(page, 'A02', 'explore');
  test.skip(!(await until(page, 'a02-e-pour')), 'this practice drew no pouring question');
  await page.getByTestId('pour').click();
  await page.getByTestId('next-shelf').click();
  await expect(page.getByText('Seal ten first')).toBeVisible();
  await page.getByTestId('seal').click();
  await page.getByTestId('pour').click();
  await page.getByTestId('next-shelf').click();
  await expect(page.getByText('How much is there?')).toBeVisible();
  await answerCurrent(page);
  await expect(page.getByTestId('feedback')).toHaveClass(/good/);
});

test('borrowing is an action: a short shelf opens a bigger unit', async ({ page }) => {
  await advanceProfile(page);
  await practise(page, 'A03', 'explore');
  test.skip(!(await until(page, 'a03-e-borrow')), 'this practice drew no borrowing question');
  await page.getByTestId('give').click();
  await expect(page.getByText('Open one bigger unit')).toBeVisible();
  await page.getByTestId('uncap-t').click();
  await page.getByTestId('give').click();
  await page.getByTestId('give').click();
  await expect(page.getByText('left on the shelves')).toBeVisible();
  await answerCurrent(page);
  await expect(page.getByTestId('feedback')).toHaveClass(/good/);
});

for (const cat of ['A01', 'A02', 'A03', 'A04']) test(`${cat}: every stage can be practised to the end without side scrolling`, async ({ page }) => {
  await advanceProfile(page);
  for (const stage of ['explore', 'practise', 'apply']) {
    await practise(page, cat, stage);
    for (let i = 0; i < 12 && !(await page.getByTestId('results').count()); i++) {
      await noSideScroll(page);
      await answerCurrent(page);
      await expect(page.getByTestId('feedback'), `${cat} ${stage}`).toHaveClass(/good/);
      await page.getByTestId('next').click();
      await page.waitForTimeout(60);
    }
    await page.getByTestId('to-map').click();
  }
});

test('a grown-up can switch gardens and nothing is lost', async ({ page }) => {
  await advanceProfile(page);
  await openParent(page);
  await page.getByTestId('to-settings').click();
  await page.getByTestId('tier-setting').selectOption('class1');
  await page.goto('/?e2e');
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('flight-card')).toBeVisible();
});
