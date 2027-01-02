import { useState } from 'react';
import { msg } from '../../engine/types';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Plank Bridge: the gap in the path is so many steps wide, and planks have to fill it exactly. Every plank is drawn
 * as long as its number, so the child sees what is still missing: making a number out of parts.
 */
interface Round extends PlayRound { gap: number; planks: number[]; /** exactly this many planks (0 = any) */ use: number }

/** Every way to fill the gap with some of the planks: indexes into `planks`. */
function ways(planks: number[], gap: number, use: number): number[][] {
  const out: number[][] = [];
  for (let m = 1; m < 1 << planks.length; m++) {
    const pick = planks.map((_, i) => i).filter((i) => m & (1 << i));
    if ((!use || pick.length === use) && pick.reduce((s, i) => s + planks[i], 0) === gap) out.push(pick);
  }
  return out;
}

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<Round>) {
  const t = useT();
  const { gap, planks, use } = round;
  const [laid, setLaid] = useState<number[]>([]);
  const sum = laid.reduce((s, i) => s + planks[i], 0);
  const lay = (i: number) => {
    if (done) return;
    if (laid.includes(i)) { sfx.pop(); setLaid(laid.filter((x) => x !== i)); return; }
    const next = sum + planks[i];
    if (next > gap) { onSlip(msg('play.bridge.long', { n: planks[i], left: gap - sum })); return; }
    const now = [...laid, i];
    if (next === gap && use && now.length !== use) { onSlip(msg('play.bridge.count', { use })); return; }
    sfx.drop();
    setLaid(now);
    if (next === gap) onSolved();
  };
  const at = (v: number) => `${(v / gap) * 100}%`;
  return (
    <div className="pg-bridge">
      <div className="pg-river" role="img" aria-label={t('play.bridge.say', { gap, sum })}>
        <span className="pg-bank">🐝</span>
        <div className="pg-gap">
          {laid.map((i, k) => <span key={i} className={`pg-plank t${i % 3}`} style={{ width: at(planks[i]) }}>{planks[laid[k]]}</span>)}
          {hint >= 2 && !done && sum < gap && <span className="pg-missing" style={{ width: at(gap - sum) }}>{gap - sum}</span>}
          <i className="pg-ticks" style={{ backgroundSize: `${100 / gap}% 100%` }} aria-hidden />
        </div>
        <span className="pg-bank">🌻</span>
      </div>
      <p className="pg-sum num" aria-live="polite">{sum === gap ? `${laid.map((i) => planks[i]).join(' + ')} = ${gap}` : `${laid.length > 1 ? `${laid.map((i) => planks[i]).join(' + ')} = ` : ''}${sum} / ${gap}`}</p>
      <div className="pg-stack">
        {planks.map((p, i) => (
          <button key={i} type="button" className={`pg-plank t${i % 3} ${laid.includes(i) ? 'laid' : ''}`} style={{ width: `max(56px, ${(p / gap) * 48}%)` }} onClick={() => lay(i)} disabled={done} aria-pressed={laid.includes(i)} data-once data-testid={`plank-${i}`}>{p}</button>
        ))}
      </div>
    </div>
  );
}

export default defineGame<Round>({
  id: 'bridge', icon: '🌉', rounds: 6, Board,
  make(rng, tier, step) {
    const big = tier === 'advance';
    const use = step < 2 ? 2 : step < 4 ? 0 : 3;
    const gap = big ? rng.int(4 + step * 3, 10 + step * 8) + 8 : rng.int(5 + step, 8 + step * 2);
    const count = use === 3 || (step >= 2 && rng.bool()) ? 3 : 2;
    // cut the gap into parts that differ, then add planks that do not help
    const cuts = rng.shuffle(Array.from({ length: gap - 1 }, (_, i) => i + 1)).slice(0, count - 1).sort((a, b) => a - b);
    const parts = [...cuts, gap].map((c, i) => c - (cuts[i - 1] ?? 0));
    const extra: number[] = [];
    for (let k = 0; k < 40 && parts.length + extra.length < 5; k++) { const p = rng.int(1, gap - 1); if (!parts.includes(p) && !extra.includes(p)) extra.push(p); }
    const planks = rng.shuffle([...parts, ...extra]);
    const way = ways(planks, gap, use)[0] ?? [];
    const sum = way.map((i) => planks[i]).join(' + ');
    return {
      gap, planks, use,
      prompt: use ? msg('play.bridge.ask', { gap, use }) : msg('play.bridge.askAny', { gap }),
      hints: [msg('play.bridge.h1'), use ? msg('play.bridge.h2use', { use }) : msg('play.bridge.h2')],
      why: msg(ways(planks, gap, use).length > 1 ? 'play.bridge.why2' : 'play.bridge.why', { sum, gap }),
      solve: way.map((i) => `plank-${i}`),
    };
  },
  check(r) {
    const errs: string[] = [];
    if (r.planks.length !== 5 || new Set(r.planks).size !== 5) errs.push('five different planks are needed');
    if (r.planks.some((p) => p < 1 || p >= r.gap)) errs.push('a plank fills the gap alone');
    if (!ways(r.planks, r.gap, r.use).length) errs.push('the gap cannot be filled');
    return errs;
  },
});
