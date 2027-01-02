/**
 * Plays Play Meadow games to the end in a real browser at several sizes, by pressing each round's own `solve` list.
 *   node tests/play-walk.mjs bridge,pairs [outDir]      (needs the dev server on 5188; BASE=http://… for another)
 * Reports side scroll, page errors, controls under 48 px, rounds that are not solved, and a board taller than the screen.
 */
import { chromium } from '@playwright/test';
const games = (process.argv[2] ?? 'bridge').split(',');
const out = process.argv[3];
const base = process.env.BASE ?? 'http://localhost:5188';
const SIZES = [['class1', 'en', 390, 844], ['advance', 'en', 360, 640], ['advance', 'ta', 390, 844], ['class1', 'ta', 844, 390], ['advance', 'en', 844, 390]];
const b = await chromium.launch();
let bad = 0;
await Promise.all(SIZES.map(async ([tier, lang, w, h]) => {
  const tag = `${tier}-${lang}-${w}`;
  const say = (...x) => { bad++; console.log('PROBLEM', tag, ...x); };
  const page = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', (e) => say('page error', String(e).slice(0, 200)));
  const T = (id) => page.getByTestId(id);
  try {
    await page.goto(`${base}/?e2e`);
    await T('play').click();
    if (lang === 'ta') await T('lang-ta').click();
    await T('nickname').fill('Ila');
    if (tier === 'advance') await T('tier-advance').click();
    await T('create-profile').click(); await T('intro-skip').click(); await T('skip-controls').click();
    await T('play-meadow').click();
    for (const g of games) {
      await T(`play-${g}`).click();
      for (let i = 0; ; i++) {
        await page.waitForFunction((n) => window.__playRound?.step === n, i);
        await page.waitForTimeout(420);
        const { solve } = await page.evaluate(() => window.__playRound);
        const look = async (when) => {
          const r = await page.evaluate(() => ({ side: document.documentElement.scrollWidth - document.documentElement.clientWidth, tall: document.documentElement.scrollHeight - innerHeight,
            small: [...document.querySelectorAll('button')].filter((e) => e.offsetWidth && (e.offsetWidth < 47 || e.offsetHeight < 47)).map((e) => `${e.dataset.testid} ${e.offsetWidth}x${e.offsetHeight}`).slice(0, 4) }));
          if (r.side > 0) say(g, i, when, 'side scroll', r.side);
          if (r.tall > 0 && h > 500) console.log('note', tag, g, i, when, 'page scrolls by', r.tall);
          if (r.small.length) say(g, i, when, 'small controls', r.small.join(', '));
        };
        await look('start');
        if (out && (i === 0 || i === 4)) await page.screenshot({ path: `${out}/${g}-${tag}-${i}.png` });
        if (i === 1) { await T('play-hint').click(); await T('play-hint').click(); await page.waitForTimeout(250); await look('hint'); if (out) await page.screenshot({ path: `${out}/${g}-${tag}-hint.png` }); }
        for (const id of solve) await T(id).click();
        await T('play-next').waitFor().catch(() => { throw new Error(`${g} round ${i} not solved by ${solve}`); });
        await look('solved');
        if (out && i === 0) await page.screenshot({ path: `${out}/${g}-${tag}-solved.png` });
        await T('play-next').click();
        if (await T('play-over').count()) break;
      }
      await T('play-more').click();
      console.log('ok', tag, g);
    }
  } catch (e) { say(String(e).slice(0, 300)); if (out) await page.screenshot({ path: `${out}/stop-${tag}.png` }); }
}));
await b.close();
console.log(bad ? `${bad} problems` : 'all fine');
process.exit(bad ? 1 : 0);
