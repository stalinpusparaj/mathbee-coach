import { arr, num, SOLUTION } from '../sceneTypes';
import type { SkinnedSceneProps } from './skins';
import { sumOf } from '../../engine/math';
import { useT } from '../../i18n/useT';

/**
 * Bunny's market. Coins and notes are plain play money drawn from their number (round = coin,
 * oblong = note), never a picture of real currency.
 */
export function MoneyPiece({ v, paise }: { v: number; paise?: boolean }) {
  const note = !paise && v >= 10;
  return <span className={`money ${note ? 'note' : 'coin'} m${v}`} aria-hidden>{paise ? `${v}p` : `₹${v}`}</span>;
}

/** The fewest pieces from the tray that make an amount. */
function fewest(goal: number, tray: number[]): number[] {
  const out: number[] = [];
  for (const v of [...tray].sort((a, b) => b - a)) while (sumOf(out) + v <= goal) out.push(v);
  return out;
}

/** One purse to count (tap a piece once it is counted), or two purses to compare. */
export function PurseScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'purse') return null;
  const { pieces, other } = q.scene;
  const solved = reveal >= SOLUTION;
  const counted = arr<number>(work.counted);
  const tap = (i: number) => setWork({ ...work, counted: counted.includes(i) ? counted.filter((x) => x !== i) : [...counted, i] });
  const purse = (list: number[], side: string, base: number) => (
    <div className="purse" key={side}>
      {other && <strong>{t(side === 'a' ? 'a06.purseA' : 'a06.purseB')}</strong>}
      <ul>
        {list.map((v, i) => (
          <li key={i}>
            {interactive ? (
              <button type="button" className={counted.includes(base + i) ? 'counted' : ''} onClick={() => tap(base + i)} aria-label={t('money.piece', { n: v })} aria-pressed={counted.includes(base + i)} data-testid={`piece-${base + i}`}><MoneyPiece v={v} /></button>
            ) : <MoneyPiece v={v} />}
            {!other && reveal >= 2 && (solved || i < list.length - 1) && <small>{sumOf(list.slice(0, i + 1))}</small>}
          </li>
        ))}
      </ul>
      {other && solved && <b className="purse-total">₹{sumOf(list)}</b>}
    </div>
  );
  return (
    <div className={`scene purses ${other ? 'two' : ''} ${bw ? 'bw' : ''}`} data-testid="purse">
      {purse(pieces, 'a', 0)}{other && purse(other, 'b', pieces.length)}
    </div>
  );
}

/**
 * The counter. Paying: the price is on the tag and part of it is already down. Giving change: start at
 * the price and put money down until the customer's note is reached. Any mix that is right counts.
 */
export function TillScene({ q, work, setWork, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'till') return null;
  const { mode, price, paid, tray } = q.scene;
  const solved = reveal >= SOLUTION;
  const from = Math.min(price, paid);
  const goal = Math.abs(price - paid);
  const down = solved ? fewest(goal, tray) : arr<number>(work.down);
  const put = (next: number[]) => { setWork({ ...work, down: next }); setResponse({ kind: 'number', value: next.length ? sumOf(next) : null }); };
  // the running total is part of the first stage; later it comes with a hint
  const running = solved || q.stage === 'explore' || reveal >= 1;
  return (
    <div className={`scene till ${bw ? 'bw' : ''}`} data-testid="till" data-sum={sumOf(down)}>
      <div className="till-top">
        <span className="price-tag">{t('till.price')} <strong>₹{price}</strong></span>
        <span className="till-paid">{t(mode === 'pay' ? 'till.down' : 'till.given')} <MoneyPiece v={paid} /></span>
      </div>
      <div className="till-counter" aria-live="polite">
        {down.length === 0 && <span className="till-empty">{t(mode === 'pay' ? 'till.putRest' : 'till.putChange')}</span>}
        {down.map((v, i) => interactive && !solved
          ? <button key={i} type="button" onClick={() => put(down.filter((_, k) => k !== i))} aria-label={t('money.back', { n: v })}><MoneyPiece v={v} /></button>
          : <MoneyPiece key={i} v={v} />)}
      </div>
      {running && <p className="till-sum">{t(mode === 'pay' ? 'till.sumPay' : 'till.sumChange', { from, now: from + sumOf(down) })}</p>}
      {interactive && !solved && (
        <div className="till-tray" role="group" aria-label={t('till.tray')}>
          {tray.map((v) => <button key={v} type="button" onClick={() => put([...down, v])} disabled={down.length >= 20} aria-label={t('money.put', { n: v })} data-pitch={v} data-testid={`put-${v}`}><MoneyPiece v={v} /></button>)}
        </div>
      )}
    </div>
  );
}

/** Equal coins or notes, put down one at a time until they make the amount. */
export function StackScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'stack') return null;
  const { unit, goal, paise } = q.scene;
  const solved = reveal >= SOLUTION;
  const most = goal / unit;
  const n = solved ? most : num(work.n);
  const totals = solved || q.stage === 'explore' || reveal >= 1;
  return (
    <div className={`scene stack ${bw ? 'bw' : ''}`} data-testid="stack" data-n={n}>
      <ol className="stack-row">
        {Array.from({ length: Math.max(n, 1) }, (_, i) => <li key={i} className={i < n ? '' : 'ghost'}><MoneyPiece v={unit} paise={paise} />{totals && i < n && <small>{(i + 1) * unit}</small>}</li>)}
      </ol>
      {interactive && !solved && (
        <div className="scene-tools center">
          <button type="button" className="btn small" onClick={() => setWork({ ...work, n: n + 1 })} disabled={n >= most + 2} data-testid="stack-more">{t('stack.more')}</button>
          <button type="button" className="btn small secondary" onClick={() => setWork({ ...work, n: n - 1 })} disabled={n <= 0}>{t('ui.undo')}</button>
        </div>
      )}
    </div>
  );
}

const GOODS_ICON: Record<string, string> = { kite: '🪁', ball: '⚽', rose: '🌹', pencil: '✏️', balloon: '🎈', banana: '🍌', book: '📘', top: '🪀', sweet: '🍬', garland: '💐' };

/** The stall with its price tags; a hint rings what is being bought. */
export function ShopScene({ q, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'shop') return null;
  const { items, basket } = q.scene;
  return (
    <div className={`scene shop ${bw ? 'bw' : ''}`} data-testid="shop">
      <ul className="stall">
        {items.map((i) => {
          const n = basket.find((b) => b.id === i.id)?.n ?? 0;
          return (
            <li key={i.id} className={n && reveal >= 1 ? 'here' : ''}>
              <span className="ware" aria-hidden>{GOODS_ICON[i.id]}</span>
              <span className="ware-name">{t(`ware.${i.id}`)}</span>
              <strong>₹{i.price}{n > 1 && reveal >= 1 && <b className="times"> × {n}</b>}</strong>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
