import { expect, type Page } from '@playwright/test';

type Answer =
  | { kind: 'number'; value: number }
  | { kind: 'choice'; value: string; options: { id: string }[] }
  | { kind: 'order'; value: string[] }
  | { kind: 'fields'; fields: { id: string; value: number }[]; byScene?: boolean }
  | { kind: 'time'; h: number; m: number };

export async function current(page: Page): Promise<{ answer: Answer; scene: { type: string; startH?: number; startM?: number; mode?: string }; templateId: string }> {
  await page.waitForFunction(() => (window as unknown as { __mathbeeAnswer?: unknown }).__mathbeeAnswer);
  return page.evaluate(() => (window as unknown as { __mathbeeAnswer: never }).__mathbeeAnswer);
}

async function typeNumber(page: Page, n: number) {
  for (const d of String(n)) await page.getByTestId(`key-${d}`).first().click();
}

/** Give the correct (or a deliberately wrong) response to the current question and press Check. */
export async function answerCurrent(page: Page, correct = true) {
  const { answer: a, scene } = await current(page);
  switch (a.kind) {
    case 'number':
      // hands-on scenes keep the keypad folded until it is asked for
      if (await page.getByTestId('open-keypad').count()) await page.getByTestId('open-keypad').click();
      // Bunny's counter: the coins and notes that are put down are the answer
      if (a.byScene && await page.getByTestId('till').count()) {
        let rest = correct ? a.value : a.value + 1;
        for (const v of [...(scene as unknown as { tray: number[] }).tray].sort((x, y) => y - x)) for (; rest >= v; rest -= v) await page.getByTestId(`put-${v}`).click();
        break;
      }
      // Elephant's jug: the water that is poured in is the answer
      if (a.byScene && scene.type === 'jug' && await page.getByTestId('jug').count() && await page.locator('[data-testid^="cup-"]').count()) {
        let rest = correct ? a.value : 50;
        for (const v of (scene as unknown as { cups: number[] }).cups) for (; rest >= v; rest -= v) await page.getByTestId(`cup-${v}`).click();
        break;
      }
      // Bear's bakery: the parts or tiles that are coloured, and the mark where the bee lands, are the answer
      if (a.byScene && scene.type === 'parts' && await page.locator('[data-testid^="part-"]').count()) {
        for (let i = 0; i < (correct ? a.value : a.value + 1); i++) await page.getByTestId(`part-${i}`).dispatchEvent('click');
        break;
      }
      if (a.byScene && scene.type === 'set' && await page.locator('[data-testid^="cell-"]:not([disabled])').count()) {
        for (let i = 0; i < (correct ? a.value : a.value + 1); i++) await page.getByTestId(`cell-${i}`).click();
        break;
      }
      if (a.byScene && scene.type === 'path' && await page.locator('[data-testid^="mark-"]').count()) {
        await page.getByTestId(`mark-${correct ? a.value : a.value === 1 ? 2 : a.value - 1}`).dispatchEvent('click');
        break;
      }
      // Peacock's count: the visitors that are tapped, the pictures that are put up and the bar that is raised are the answer
      if (a.byScene && scene.type === 'watch' && await page.locator('[data-testid^="visitor-"]:not([disabled])').count()) {
        const kind = await page.getByTestId('watch').getAttribute('data-target');
        const mine = page.locator(`[data-testid^="visitor-"][data-kind="${kind}"]`);
        const n = await mine.count();
        for (let i = 0; i < (correct ? n : n - 1); i++) await mine.nth(i).click();
        break;
      }
      if (a.byScene && scene.type === 'chart' && await page.getByTestId('pic-more').count()) {
        for (let i = 0; i < (correct ? a.value : a.value + 1); i++) await page.getByTestId('pic-more').click();
        break;
      }
      if (a.byScene && scene.type === 'chart' && await page.getByTestId('bar-up').count()) {
        for (let i = 0; i < (correct ? a.value : a.value - 1); i++) await page.getByTestId('bar-up').click();
        break;
      }
      await page.getByRole('button', { name: /clear|அழி/i }).first().click().catch(() => undefined);
      await typeNumber(page, correct ? a.value : a.value + 1);
      break;
    case 'choice': {
      const id = correct ? a.value : a.options.find((o) => o.id !== a.value)!.id;
      // number stones, paper notes, months, things on a shelf and path tiles are their own buttons
      const own = page.getByTestId(`stone-${id.slice(1)}`).or(page.getByTestId(`note-${id}`)).or(page.getByTestId(`month-${id.slice(1)}`)).or(page.getByTestId(`pick-${id}`)).or(page.getByTestId(`tile-${id}`));
      await (await page.getByTestId(`choice-${id}`).count() ? page.getByTestId(`choice-${id}`) : own).click();
      break;
    }
    case 'order': {
      const order = correct ? a.value : [...a.value].reverse();
      for (const id of order) await page.getByTestId(`order-${id}`).click();
      break;
    }
    case 'fields':
      // Pollen Pairs: tap the two flowers (a wrong pair is any other two)
      if (a.byScene && scene.type === 'pollen' && await page.getByTestId('pollen').count() && await page.locator('[data-testid^="flower-"]:not([disabled])').count()) {
        const right = a.fields.map((f) => f.value);
        const flowers = (scene as unknown as { flowers: number[] }).flowers;
        for (const v of correct ? right : flowers.filter((x) => !right.includes(x)).slice(0, 2)) await page.getByTestId(`flower-${v}`).click();
        break;
      }
      for (const f of a.fields) {
        // the honey store is itself the input: tap its shelves
        if (a.byScene && await page.getByTestId(`more-${f.id}`).count()) {
          for (let i = 0; i < (correct ? f.value : f.value === 9 ? 8 : f.value + 1); i++) await page.getByTestId(`more-${f.id}`).click();
          continue;
        }
        await page.getByTestId(`field-${f.id}`).click();
        await typeNumber(page, correct ? f.value : f.value + 1);
      }
      break;
    case 'time': {
      const clock = page.getByRole('slider');
      await clock.focus();
      const h0 = scene.startH ?? 12;
      const m0 = scene.startM ?? 0;
      const targetH = correct ? a.h : (a.h % 12) + 1;
      const dh = (((targetH - h0) % 12) + 12) % 12;
      for (let i = 0; i < dh; i++) await page.keyboard.press('ArrowUp');
      for (let i = 0; i < (a.m - m0 + 60) % 60 / 5; i++) await page.keyboard.press('ArrowRight');
      // the keypad listener is not involved; make sure a response was recorded even if no move was needed
      if (dh === 0 && a.m === m0) { await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowDown'); }
      break;
    }
  }
  await page.getByTestId('check').click();
}

/** After "create player": skip the story intro (its skip button shows after 2 s), then the button practice. */
export async function finishOnboarding(page: Page) {
  await expect(page.getByTestId('intro')).toBeVisible();
  await page.getByTestId('intro-skip').click();
  await page.getByTestId('skip-controls').click();
}

export async function newProfile(page: Page, name = 'Ari') {
  await page.goto('/?e2e');
  await page.getByTestId('play').click();
  await page.getByTestId('nickname').fill(name);
  await page.getByTestId('create-profile').click();
  await finishOnboarding(page);
  await expect(page.getByTestId('mission')).toBeVisible();
}

/** Answer the parent gate that is showing (under ?e2e the gate exposes its answer in data-answer). */
export async function passGate(page: Page) {
  const gate = page.getByTestId('parent-gate');
  await expect(gate).toBeVisible();
  const a = await gate.getAttribute('data-answer');
  expect(a).toMatch(/^\d+$/);
  for (const d of a!) await page.getByTestId(`gate-key-${d}`).click();
  await page.getByTestId('gate-submit').click();
  await expect(gate).toHaveCount(0);
}

/** Open the grown-up area from the garden map or welcome screen (a tap, then the gate). */
export async function openParent(page: Page) {
  await page.getByTestId('parent-hold').click();
  await passGate(page);
  await expect(page.getByTestId('parent')).toBeVisible();
}

/** Worksheets & tests now live in the grown-up area. */
export async function openTests(page: Page) {
  await openParent(page);
  await page.getByTestId('to-tests').click();
}

export async function nectar(page: Page): Promise<number> {
  return page.evaluate(async () => {
    const db: IDBDatabase = await new Promise((res, rej) => { const r = indexedDB.open('mathbee-coach', 1); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const raw: string = await new Promise((res) => { const q = db.transaction('kv').objectStore('kv').get('app'); q.onsuccess = () => res(q.result); });
    const st = JSON.parse(raw);
    return st.profiles.find((p: { id: string }) => p.id === st.activeProfileId).nectar;
  });
}
