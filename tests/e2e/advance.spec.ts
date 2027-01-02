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

const home = async (page: Page) => { await page.goto('/?e2e'); await page.getByTestId('continue').click(); await expect(page.getByTestId('academy')).toBeVisible(); };

async function openAllLevels(page: Page) {
  await openParent(page);
  await page.getByTestId('to-settings').click();
  await page.getByTestId('open-all').check();
}

async function startLevel(page: Page, level: string) {
  await home(page);
  await page.getByTestId('adventure-btn').click();
  await page.getByTestId(`adv-world-${level.slice(0, level.indexOf('-'))}`).click();
  await page.getByTestId(`level-${level}`).click();
  await page.getByTestId('level-go').click();
  await expect(page.getByTestId('session')).toBeVisible();
}

/** Answer until a hands-on question of this template shows. The level must contain it: never skipped. */
async function until(page: Page, templateId: string) {
  for (let i = 0; i < 4; i++) {
    if ((await current(page)).templateId === templateId && await page.locator('.session.interactive').count()) return;
    await answerCurrent(page);
    await page.getByTestId('next').click();
    await page.waitForTimeout(150);
  }
  throw new Error(`${templateId} never came up`);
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
  await openAllLevels(page);
  await startLevel(page, 'a2-01');
  await until(page, 'a02-e-pour');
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
  await openAllLevels(page);
  await startLevel(page, 'a3-01');
  await until(page, 'a03-e-borrow');
  await page.getByTestId('give').click();
  await expect(page.getByText('Open one bigger unit')).toBeVisible();
  await page.getByTestId('uncap-t').click();
  await page.getByTestId('give').click();
  await page.getByTestId('give').click();
  await expect(page.getByText('left on the shelves')).toBeVisible();
  await answerCurrent(page);
  await expect(page.getByTestId('feedback')).toHaveClass(/good/);
});

for (const cat of ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10']) test(`${cat}: every stage can be practised to the end without side scrolling`, async ({ page }) => {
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

// ---------- Honey Academy places ----------

async function finishSession(page: Page, correct = true) {
  for (let i = 0; i < 12 && !(await page.getByTestId('results').count()); i++) {
    await answerCurrent(page, correct || i > 0);
    if (!correct && i === 0) { await page.getByTestId('try-again').click(); await answerCurrent(page); }
    await expect(page.getByTestId('feedback')).toHaveClass(/good/);
    await page.getByTestId('next').click();
    await page.waitForTimeout(80);
  }
  await page.getByTestId('to-map').click();
}

test('Table Comb: choosing a dark cell practises that fact and makes it glow', async ({ page }) => {
  await advanceProfile(page);
  await page.getByTestId('academy-comb').click();
  await page.getByTestId('fact-7x8').click();
  await expect(page.getByTestId('fact-7x8')).toHaveClass(/s0/);
  await page.getByTestId('light-this').click();
  const { scene } = await current(page);
  expect([(scene as unknown as { rows: number }).rows, (scene as unknown as { cells: number }).cells].sort()).toEqual([7, 8]);
  await finishSession(page);
  await page.getByTestId('academy-comb').click();
  await expect(page.getByTestId('fact-7x8')).toHaveClass(/s1/);
  await noSideScroll(page);
});

test('Mistake Garden: a slip plants a seedling, watering it makes a bud', async ({ page }) => {
  await advanceProfile(page);
  await practise(page, 'A02', 'explore');
  await finishSession(page, false);
  await page.getByTestId('academy-seedlings').click();
  await expect(page.locator('.seed-bed.st0, .seed-bed.st1').first()).toBeVisible();
  if (await page.getByTestId('tend').count()) {
    await page.getByTestId('tend').click();
    await finishSession(page);
    await page.getByTestId('academy-seedlings').click();
  }
  await expect(page.locator('.seed-bed.st1').first()).toBeVisible();
});

test('Honey Kitchen: flowers from two worlds make a honey that stays on the shelf', async ({ page }) => {
  await advanceProfile(page);
  for (const cat of ['A01', 'A02']) { await practise(page, cat, 'explore'); await finishSession(page); }
  await page.getByTestId('academy-honeys').click();
  await page.getByTestId('make-meadow').click();
  await expect(page.getByTestId('recipe-meadow')).toHaveClass(/done/);
  await home(page);
  await page.getByTestId('academy-honeys').click();
  await expect(page.getByTestId('recipe-meadow')).toHaveClass(/done/);
  await expect(page.getByTestId('flower-A01')).toHaveText('0');
});

test('Bee Challenge: put down, picked up again, handed in: a count, no percentage, and seedlings to water', async ({ page }) => {
  await advanceProfile(page);
  await page.getByTestId('academy-challenge').click();
  await page.getByTestId('challenge-sprint').click();
  await expect(page.getByTestId('mock')).toBeVisible();
  await page.locator('.choice, .key').first().click();
  await page.getByTestId('mock-submit').click();
  await page.getByTestId('challenge-later').click();
  await page.getByTestId('academy-challenge').click();
  await page.getByTestId('challenge-resume').click();
  for (let i = 0; i < 9; i++) await page.getByTestId('mock-next').click();
  await page.getByTestId('mock-submit').click();
  await page.getByTestId('confirm-submit').click();
  await expect(page.getByTestId('challenge-score')).toContainText('of 10');
  await expect(page.getByTestId('challenge-results')).not.toContainText('%');
  await noSideScroll(page);
  await page.getByTestId('challenge-tend').click();
  await expect(page.getByTestId('session')).toBeVisible();
});

test('Bee Flight with times tables: a whole flight, its own best, and cells that glow', async ({ page }) => {
  await advanceProfile(page);
  await page.getByTestId('academy-fly').click();
  await page.getByTestId('academy-fly-a4').click();
  await page.getByTestId('flight-go').click();
  type H = { phase: string; gate: number; correctLane: number; pass: (l: number) => void };
  for (let g = 0; g < 8; g++) {
    await page.waitForFunction((n) => { const h = (window as unknown as { __mathbeeFlight?: H }).__mathbeeFlight; return !!h && h.phase === 'fly' && h.gate === n && h.correctLane >= 0; }, g);
    await expect(page.getByTestId('flight-prompt')).toContainText(/×|times/);
    await page.evaluate(() => { const h = (window as unknown as { __mathbeeFlight: H }).__mathbeeFlight; h.pass(h.correctLane); });
  }
  await expect(page.getByTestId('flight-results')).toBeVisible({ timeout: 40_000 });
  await expect(page.getByTestId('flight-stars')).toHaveAttribute('data-n', '3');
  await home(page);
  await page.getByTestId('academy-comb').click();
  expect(await page.locator('.fact-cell.s1').count()).toBeGreaterThan(2);
});

test('mini-games play to the end: Pollen Pairs, the broken pattern and Frog Hops', async ({ page }) => {
  await advanceProfile(page);
  await openAllLevels(page);
  for (const level of ['a2-03', 'a1-07', 'a3-04', 'a4-07']) {
    await startLevel(page, level);
    for (let i = 0; i < 6; i++) {
      await noSideScroll(page);
      await answerCurrent(page);
      await expect(page.getByTestId('feedback'), level).toHaveClass(/good/);
      await page.getByTestId('next').click();
    }
    await expect(page.getByTestId('level-results')).toBeVisible();
  }
});

test('Beaver’s workshop: tiles are laid in the path, a thing on the shelf is the answer, and Beaver waits at the flight', async ({ page }) => {
  await advanceProfile(page);
  await openAllLevels(page);
  // laid tiles show in the path itself, and can be taken back
  await startLevel(page, 'a7-06');
  await expect(page.getByTestId('journey-story')).toContainText('Beaver');
  await until(page, 'a07-p-lay');
  const laid = page.locator('.tile.ask .tile-svg');
  await expect(laid).toHaveCount(0);
  await page.locator('[data-testid^="order-k-"]').first().click();
  await expect(laid).toHaveCount(1);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(laid).toHaveCount(0);
  for (let i = 0; i < 8 && !(await page.getByTestId('level-results').count()); i++) {
    await answerCurrent(page);
    await expect(page.getByTestId('feedback')).toHaveClass(/good/);
    await page.getByTestId('next').click();
    await page.waitForTimeout(60);
  }
  await expect(page.getByTestId('level-results')).toBeVisible();
  // the shelf is the answer panel: a tapped thing is chosen, another tap changes the choice
  await startLevel(page, 'a7-01');
  await until(page, 'a07-e-tap');
  await page.getByTestId('pick-g0').click();
  await page.getByTestId('pick-g1').click();
  await expect(page.locator('.shape-shelf li.on')).toHaveCount(1);
  await answerCurrent(page);
  await expect(page.getByTestId('feedback')).toHaveClass(/good/);
  await page.getByTestId('pause').click();
  await page.getByTestId('stop').click();
  await home(page);
  await page.getByTestId('academy-fly').click();
  await page.getByTestId('academy-fly-a7').click();
  await expect(page.getByTestId('flight-intro').locator('img[src*="beaver"]')).toBeVisible();
});

test('Elephant’s farm: slide to 0, make the balance level, pour to the mark, tie a kilogram, and Elephant waits at the flight', async ({ page }) => {
  await advanceProfile(page);
  await openAllLevels(page);
  const scene = async <T,>() => (await current(page)).scene as unknown as T;
  const right = async () => { await answerCurrent(page); await expect(page.getByTestId('feedback')).toHaveClass(/good/); };
  const leave = async () => { await page.getByTestId('pause').click(); await page.getByTestId('stop').click(); };

  // the ruler: the arrows move the thing, it stops at 0, and it can be dragged
  await startLevel(page, 'a8-02');
  await expect(page.getByTestId('journey-story')).toContainText('Elephant');
  await until(page, 'a08-e-ruler');
  const { start } = await scene<{ start: number }>();
  const ruler = page.getByTestId('ruler');
  await expect(ruler).toHaveAttribute('data-at', String(start));
  // the thing may lie at the far end already: then it can only go left
  const way = await page.getByTestId('slide-right').isEnabled() ? 1 : -1;
  await page.getByTestId(way > 0 ? 'slide-right' : 'slide-left').click();
  await expect(ruler).toHaveAttribute('data-at', String(start + way));
  const box = (await page.getByTestId('ruled').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x - 200, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(ruler).toHaveAttribute('data-at', '0');
  await expect(page.getByTestId('slide-left')).toBeDisabled();
  await right();
  await leave();

  // the balance: too much tips it over, a weight comes off again, and level is level
  await startLevel(page, 'a8-03');
  await until(page, 'a08-e-weigh');
  const { grams } = await scene<{ grams: number }>();
  const balance = page.getByTestId('balance');
  // a small weight first, so that the big ones never make it level on the way
  const small = grams % 500 === 50 ? 100 : 50;
  await page.getByTestId(`iron-${small}`).click();
  for (let put = small; put <= grams; put += 500) await page.getByTestId('iron-500').click();
  await expect(balance).toHaveAttribute('data-tilt', 'right');
  const off = balance.getByRole('button', { name: /^Take off/ });
  for (let n = await off.count(); n > 0; n--) { await off.first().click(); await expect(off).toHaveCount(n - 1); }
  let left = grams;
  for (const v of [500, 200, 100, 50]) for (; left >= v; left -= v) await page.getByTestId(`iron-${v}`).click();
  await expect(balance).toHaveAttribute('data-tilt', 'level');
  await expect(page.getByTestId('iron-50')).toBeDisabled();
  await right();
  await leave();

  // the jug: a cup can go back, and the poured water is the answer
  await startLevel(page, 'a8-04');
  await until(page, 'a08-e-pour');
  const { level } = await scene<{ level: number }>();
  await page.getByTestId('cup-50').click();
  await expect(page.getByTestId('jug')).toHaveAttribute('data-water', String(level + 50));
  await page.getByTestId('cup-back').click();
  await expect(page.getByTestId('jug')).toHaveAttribute('data-water', String(level));
  await right();
  await leave();

  // 1000 g are tied into 1 kg
  await startLevel(page, 'a8-14');
  await until(page, 'a08-a-addTrade');
  await expect(page.getByTestId('two-units')).toHaveAttribute('data-traded', '0');
  await page.getByTestId('trade').click();
  await expect(page.getByTestId('two-units')).toHaveAttribute('data-traded', '1');
  await right();
  await noSideScroll(page);
  await leave();

  await home(page);
  await page.getByTestId('academy-fly').click();
  await page.getByTestId('academy-fly-a8').click();
  await expect(page.getByTestId('flight-intro').locator('img[src*="elephant"]')).toBeVisible();
  await expect(page.getByTestId('flight-intro')).toContainText('The mangoes are ready');
});

test('Bear’s bakery: cut fair shares, colour parts, send the bee along its way, share onto plates, and Bear waits at the flight', async ({ page }) => {
  await advanceProfile(page);
  await openAllLevels(page);
  const scene = async <T,>() => (await current(page)).scene as unknown as T;
  const right = async () => { await answerCurrent(page); await expect(page.getByTestId('feedback')).toHaveClass(/good/); };
  const leave = async () => { await page.getByTestId('pause').click(); await page.getByTestId('stop').click(); };

  // the knife only cuts equal pieces: one more with every press, until every friend has one
  await startLevel(page, 'a9-01');
  await expect(page.getByTestId('journey-story')).toContainText('Bear');
  await until(page, 'a09-e-cut');
  const { d } = await scene<{ d: number }>();
  const cake = page.getByTestId('parts');
  await expect(cake).toHaveAttribute('data-pieces', '1');
  for (let i = 1; i < d; i++) await page.getByTestId('cut-more').click();
  await expect(cake).toHaveAttribute('data-pieces', String(d));
  await expect(cake.locator('.friends .fed')).toHaveCount(d);
  await page.getByTestId('cut-more').click();
  await expect(cake.locator('.friends .fed')).toHaveCount(0);
  await page.getByTestId('cut-less').click();
  await right();
  await noSideScroll(page);
  await leave();

  // a part that is coloured can be made plain again, and the coloured parts are the answer
  await startLevel(page, 'a9-02');
  await until(page, 'a09-e-shade');
  const parts = await scene<{ d: number; groups: number[] }>();
  await page.getByTestId(`part-${parts.d - 1}`).dispatchEvent('click');
  await expect(page.getByTestId('parts')).toHaveAttribute('data-on', '1');
  await page.getByTestId(`part-${parts.d - 1}`).dispatchEvent('click');
  await expect(page.getByTestId('parts')).toHaveAttribute('data-on', '0');
  await right();
  await expect(page.getByTestId('parts')).toHaveAttribute('data-on', String(parts.groups[0]));
  await leave();

  // the bee flies to the mark that is tapped
  await startLevel(page, 'a9-08');
  await until(page, 'a09-p-line');
  const way = await scene<{ steps: number }>();
  await page.getByTestId(`mark-${way.steps}`).dispatchEvent('click');
  await expect(page.getByTestId('path')).toHaveAttribute('data-at', String(way.steps));
  await right();
  await noSideScroll(page);
  await leave();

  // treats go round the plates, and the keypad comes when the pile is gone
  await startLevel(page, 'a9-13');
  await until(page, 'a09-a-share');
  const { total, plates } = await scene<{ total: number; plates: number }>();
  await expect(page.getByTestId('open-keypad')).toBeVisible();
  for (let i = 0; i < total / plates; i++) await page.getByTestId('deal').click();
  await expect(page.getByTestId('plates')).toHaveAttribute('data-rounds', String(total / plates));
  await expect(page.getByTestId('deal')).toBeDisabled();
  await expect(page.getByTestId('open-keypad')).toHaveCount(0);
  await right();
  await noSideScroll(page);
  await leave();

  await home(page);
  await page.getByTestId('academy-fly').click();
  await page.getByTestId('academy-fly-a9').click();
  await expect(page.getByTestId('flight-intro').locator('img[src*="bear"]')).toBeVisible();
  await expect(page.getByTestId('flight-intro')).toContainText('The honey cakes are cut');
});

test('Peacock’s garden count: tally the visitors, put up pictures for a number, raise a bar, and Peacock waits at the flight', async ({ page }) => {
  await advanceProfile(page);
  await openAllLevels(page);
  const scene = async <T,>() => (await current(page)).scene as unknown as T;
  const right = async () => { await answerCurrent(page); await expect(page.getByTestId('feedback')).toHaveClass(/good/); };
  const leave = async () => { await page.getByTestId('pause').click(); await page.getByTestId('stop').click(); };

  // the tenth world is found by the whole of "a10", not by "a1"
  await startLevel(page, 'a10-01');
  await expect(page.getByTestId('journey-story')).toContainText('Peacock');
  // a visitor of the kind that is counted gets a mark, another kind gets none, and a second tap takes the mark away
  await until(page, 'a10-e-mark');
  const { items, target } = await scene<{ items: string[]; target: string }>();
  const watch = page.getByTestId('watch');
  const mine = items.indexOf(target);
  await page.getByTestId(`visitor-${items.findIndex((x) => x !== target)}`).click();
  await expect(watch).toHaveAttribute('data-marks', '0');
  await expect(watch.locator('.scene-note')).toContainText('no mark');
  await page.getByTestId(`visitor-${mine}`).click();
  await expect(watch).toHaveAttribute('data-marks', '1');
  await page.getByTestId(`visitor-${mine}`).click();
  await expect(watch).toHaveAttribute('data-marks', '0');
  await right();
  await expect(watch).toHaveAttribute('data-marks', String(items.filter((x) => x === target).length));
  await noSideScroll(page);
  await leave();

  // pictures go up one at a time, and can be taken down again
  await startLevel(page, 'a10-06');
  await until(page, 'a10-p-draw');
  const chart = page.getByTestId('chart');
  await page.getByTestId('pic-more').click();
  await page.getByTestId('pic-more').click();
  await expect(chart).toHaveAttribute('data-put', '2');
  await page.getByTestId('pic-less').click();
  await page.getByTestId('pic-less').click();
  await expect(chart).toHaveAttribute('data-put', '0');
  await expect(page.getByTestId('pic-less')).toBeDisabled();
  await right();
  await noSideScroll(page);
  await leave();

  // the top of the bar goes to the line that is tapped, and the arrows move it one step
  await startLevel(page, 'a10-08');
  await until(page, 'a10-p-raise');
  await page.getByTestId('level-3').dispatchEvent('click');
  await expect(page.getByTestId('chart')).toHaveAttribute('data-put', '3');
  await page.getByTestId('bar-down').click();
  await expect(page.getByTestId('chart')).toHaveAttribute('data-put', '2');
  await page.getByTestId('bar-down').click();
  await page.getByTestId('bar-down').click();
  await expect(page.getByTestId('bar-down')).toBeDisabled();
  await right();
  await noSideScroll(page);
  await leave();

  await home(page);
  await page.getByTestId('academy-fly').click();
  await page.getByTestId('academy-fly-a10').click();
  await expect(page.getByTestId('flight-intro').locator('img[src*="peacock"]')).toBeVisible();
  await expect(page.getByTestId('flight-intro')).toContainText('Peacock’s count is under way');
});
