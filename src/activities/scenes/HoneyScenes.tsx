import { useId, useState } from 'react';
import { rec, num, SOLUTION } from '../sceneTypes';
import type { SkinnedSceneProps } from './skins';
import { PLACES, PLACE_VALUE, digitsOf, placesFor, type Place } from '../../engine/math';
import { spriteUrl } from '../../assets/manifest';
import { useT } from '../../i18n/useT';

/**
 * The shared honey kit of the Advance tier: 1 = a drop, 10 = a sealed strip, 100 = a frame,
 * 1,000 = a hive box. Two actions carry all the regrouping: seal ten of one unit into the next,
 * and uncap one unit into ten smaller ones. Tapping is enough; nothing is timed.
 */

type Store = Record<Place, number>;
const EMPTY: Store = { th: 0, h: 0, t: 0, o: 0 };
const above = (p: Place): Place | null => PLACES[PLACES.indexOf(p) - 1] ?? null;
const HEX = '5,0 9.3,2.5 9.3,7.5 5,10 0.7,7.5 0.7,2.5';

/**
 * One honey unit. The pictures are rendered from exact geometry (tools/render_honey_kit.py), so a strip
 * really shows 10 cells and a frame 100; if one cannot load, the same unit is drawn in code and the
 * amount on the shelf never changes.
 */
export function HoneyUnit({ place, tone = 'a' }: { place: Place; tone?: 'a' | 'b' }) {
  const [failed, setFailed] = useState(false);
  const url = spriteUrl(`honey_${place}_${tone}`);
  if (url && !failed) return <img className={`hu hu-${place}`} src={url} alt="" draggable={false} onError={() => setFailed(true)} />;
  return <DrawnUnit place={place} tone={tone} />;
}

function DrawnUnit({ place, tone }: { place: Place; tone: 'a' | 'b' }) {
  const id = useId();
  if (place === 'o') return <svg className={`hu hu-o tone-${tone}`} viewBox="0 0 10 10" aria-hidden><polygon points={HEX} /></svg>;
  if (place === 't') {
    return (
      <svg className={`hu hu-t tone-${tone}`} viewBox="0 0 92 12" aria-hidden>
        <rect x="0.5" y="0.5" width="91" height="11" rx="3" className="wax" />
        {Array.from({ length: 10 }, (_, i) => <polygon key={i} points={HEX} transform={`translate(${2 + i * 8.8} 1.8) scale(.84)`} />)}
      </svg>
    );
  }
  if (place === 'h') {
    return (
      <svg className={`hu hu-h tone-${tone}`} viewBox="0 0 48 48" aria-hidden>
        <defs><pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse"><polygon points={HEX} transform="scale(.4)" /></pattern></defs>
        <rect x="1" y="1" width="46" height="46" rx="4" className="wood" />
        <rect x="4" y="4" width="40" height="40" className="wax" />
        <rect x="4" y="4" width="40" height="40" fill={`url(#${id})`} />
      </svg>
    );
  }
  return (
    <svg className={`hu hu-th tone-${tone}`} viewBox="0 0 60 56" aria-hidden>
      <path d="M8 14 L20 4 H56 L44 14 Z" className="wood light" />
      <path d="M44 14 L56 4 V42 L44 52 Z" className="wood dark" />
      <rect x="8" y="14" width="36" height="38" className="wood" />
      <text x="26" y="38" textAnchor="middle" fontSize="13" fontWeight="900">1000</text>
    </svg>
  );
}

function Units({ place, n, tone, gone = 0 }: { place: Place; n: number; tone?: 'a' | 'b'; gone?: number }) {
  return (
    <span className={`honey-units of-${place}`}>
      {Array.from({ length: n }, (_, i) => <span key={i} className={i >= n - gone ? 'honey-unit gone' : 'honey-unit'}><HoneyUnit place={place} tone={tone} /></span>)}
    </span>
  );
}

function ShelfName({ place }: { place: Place }) {
  const t = useT();
  return <span className="shelf-name"><strong>{t(`place.${place}`)}</strong><small>{PLACE_VALUE[place]}</small></span>;
}

/** A01: read the store, or fill it yourself. */
export function HoneyScene({ q, work, setWork, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'honey') return null;
  const s = q.scene;
  const places = placesFor(s.digits);
  const solved = reveal >= SOLUTION;
  const store: Store = s.mode === 'read' || solved ? digitsOf(s.n) : { ...EMPTY, ...rec<number>(work.store) };
  const filling = s.mode === 'build' && interactive && !solved;
  const showCount = solved || (s.mode === 'read' ? reveal >= 2 : true);

  const put = (next: Store) => {
    setWork({ ...work, store: next });
    if (q.answer.kind === 'fields' && q.answer.byScene) setResponse({ kind: 'fields', values: Object.fromEntries(places.map((p) => [p, next[p]])) });
  };

  return (
    <div className={`scene honey ${bw ? 'bw' : ''}`} data-testid="honey">
      <ul className="shelves" aria-label={t('honey.store')}>
        {places.map((p) => {
          const n = store[p];
          const up = above(p);
          const canSeal = filling && n >= 10 && !!up && places.includes(up);
          return (
            <li key={p} className={`shelf shelf-${p} ${s.mark === p ? 'marked' : ''} ${n === 0 ? 'empty' : ''}`} data-testid={`shelf-${p}`} data-n={n}>
              <ShelfName place={p} />
              <span className="shelf-units">
                <Units place={p} n={n} />
                {canSeal && (
                  <button type="button" className="btn tiny seal" onClick={() => put({ ...store, [p]: n - 10, [up]: store[up] + 1 })} data-testid={`seal-${p}`}>{t(`honey.seal.${p}`)}</button>
                )}
              </span>
              {filling ? (
                <span className="shelf-tools">
                  <button type="button" className="round-btn" onClick={() => put({ ...store, [p]: n - 1 })} disabled={n === 0} aria-label={t('honey.less', { unit: t(`place.${p}`) })} data-testid={`less-${p}`}>−</button>
                  <output aria-live="polite">{n}</output>
                  <button type="button" className="round-btn" onClick={() => put({ ...store, [p]: n + 1 })} disabled={n >= 12} aria-label={t('honey.more', { unit: t(`place.${p}`) })} data-testid={`more-${p}`}>+</button>
                </span>
              ) : (
                <span className="shelf-count">{showCount ? n : ''}{solved && n > 0 && <small> = {n * PLACE_VALUE[p]}</small>}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ---------- written columns ----------
interface Cell { text: string; old?: string; smudge?: boolean }

function Written({ places, op, top, bottom, carry, result }: { places: Place[]; op: '+' | '-'; top: Cell[]; bottom: Cell[]; carry: (number | null)[]; result: Cell[] }) {
  const t = useT();
  const cell = (c: Cell, k: number) => (
    <td key={k} className={c.smudge ? 'smudge' : ''}>{c.old !== undefined && <s>{c.old}</s>}{c.smudge ? <span aria-label={t('honey.smudge')}>?</span> : c.text}</td>
  );
  return (
    <table className="written" aria-label={t('honey.written')}>
      <thead><tr><th aria-hidden />{places.map((p) => <th key={p} scope="col">{t(`place1.${p}`)}</th>)}</tr></thead>
      <tbody>
        {op === '+' && <tr className="carry" aria-hidden={carry.every((c) => !c)}><td />{carry.map((c, k) => <td key={k}>{c || ''}</td>)}</tr>}
        <tr><td />{top.map(cell)}</tr>
        <tr><td>{op === '+' ? '+' : '−'}</td>{bottom.map(cell)}</tr>
        <tr className="result"><td />{result.map(cell)}</tr>
      </tbody>
    </table>
  );
}

const digitCells = (n: number, places: Place[]): Cell[] => {
  const d = digitsOf(n);
  let lead = true;
  return places.map((p) => {
    if (d[p]) lead = false;
    return { text: lead && p !== 'o' ? '' : String(d[p]) };
  });
};

/** A02 and A03: the hands do it on the shelves, the written columns follow beside them. */
export function ColumnsScene(props: SkinnedSceneProps) {
  if (props.q.scene.type !== 'columns') return null;
  if (props.q.scene.smudge) return <SmudgedLedger {...props} />;
  return props.q.scene.op === '+' ? <TwoHarvests {...props} /> : <HoneyOrder {...props} />;
}

function SmudgedLedger({ q, reveal, bw }: SkinnedSceneProps) {
  if (q.scene.type !== 'columns' || !q.scene.smudge) return null;
  const { a, b, digits, smudge } = q.scene;
  const places = placesFor(digits);
  const solved = reveal >= SOLUTION;
  const blot = (cells: Cell[], row: 'b' | 'sum') => cells.map((c, k) => (smudge.row === row && places[k] === smudge.place && !solved ? { ...c, smudge: true } : c));
  return (
    <div className={`scene ledger ${bw ? 'bw' : ''}`} data-testid="ledger">
      <Written places={places} op="+" top={digitCells(a, places)} bottom={blot(digitCells(b, places), 'b')} carry={places.map(() => null)} result={blot(digitCells(a + b, places), 'sum')} />
    </div>
  );
}

/**
 * Two harvests: pour one shelf at a time, from the drops up. With ten or more on a shelf the child
 * seals ten into the next unit; going on without sealing gets a gentle word, never a wrong mark.
 */
function TwoHarvests({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'columns') return null;
  const { a, b, digits } = q.scene;
  const places = placesFor(digits);
  const fromOnes = [...places].reverse();
  const solved = reveal >= SOLUTION;
  const x = digitsOf(a);
  const y = digitsOf(b);
  /** shelves finished, counted from the drops */
  const step = solved ? places.length : num(work.step);
  const poured = !solved && !!work.poured;
  // carries of the finished shelves
  const carryIn: Store = { ...EMPTY };
  fromOnes.slice(0, step).forEach((p) => {
    const up = above(p);
    if (up && x[p] + y[p] + carryIn[p] >= 10) carryIn[up] = 1;
  });
  const cur = fromOnes[step];
  const total = cur ? x[cur] + y[cur] + carryIn[cur] : 0;
  const full = poured && total >= 10;

  return (
    <div className={`scene columns ${bw ? 'bw' : ''}`} data-testid="columns">
      <ul className="shelves" aria-label={t('honey.store')}>
        {places.map((p) => {
          const i = fromOnes.indexOf(p);
          const sum = x[p] + y[p] + carryIn[p];
          const done = i < step;
          const here = p === cur;
          return (
            <li key={p} className={`shelf shelf-${p} ${here && !solved ? 'here' : ''} ${done ? 'done' : ''}`} data-testid={`shelf-${p}`}>
              <ShelfName place={p} />
              <span className="shelf-units">
                {done ? <Units place={p} n={sum % 10} /> : (
                  <>
                    <Units place={p} n={x[p] + carryIn[p]} />
                    {here && poured ? null : <span className="gap" aria-hidden>+</span>}
                    <Units place={p} n={y[p]} tone={here && poured ? 'a' : 'b'} />
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <Written places={places} op="+" top={digitCells(a, places)} bottom={digitCells(b, places)} carry={places.map((p) => carryIn[p] || null)} result={solved ? digitCells(a + b, places) : places.map(() => ({ text: '' }))} />
      {interactive && !solved && cur && (
        <div className="scene-tools center">
          {!poured ? (
            <button type="button" className="btn small" onClick={() => setWork({ ...work, poured: true, nudge: false })} data-testid="pour">{t(`honey.pour.${cur}`)}</button>
          ) : (
            <>
              <button type="button" className="btn small" onClick={() => setWork({ step: step + 1, poured: false })} disabled={!full} data-testid="seal">{t(`honey.seal.${cur}`)}</button>
              <button type="button" className="btn small secondary" onClick={() => setWork(full ? { ...work, nudge: true } : { step: step + 1, poured: false })} data-testid="next-shelf">{t(step + 1 < places.length ? 'honey.nextShelf' : 'honey.allDone')}</button>
            </>
          )}
        </div>
      )}
      {!!work.nudge && full && <p className="scene-note" role="status">{t('honey.sealFirst')}</p>}
      {interactive && !solved && !cur && <p className="scene-note" role="status">{t('honey.nowWrite')}</p>}
    </div>
  );
}

/** A honey order: give from the drops up; when a shelf runs short, uncap one bigger unit into ten. */
function HoneyOrder({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'columns') return null;
  const { a, b, digits } = q.scene;
  const places = placesFor(digits);
  const fromOnes = [...places].reverse();
  const solved = reveal >= SOLUTION;
  const start = digitsOf(a);
  const need = digitsOf(b);
  const step = solved ? places.length : num(work.step);
  const store: Store = solved ? digitsOf(a - b) : { ...start, ...rec<number>(work.store) };
  const cur = fromOnes[step];
  const short = !!cur && store[cur] < need[cur];

  const uncap = (p: Place) => {
    const down = PLACES[PLACES.indexOf(p) + 1];
    setWork({ ...work, store: { ...store, [p]: store[p] - 1, [down]: store[down] + 10 }, nudge: false });
  };
  const give = () => (short ? setWork({ ...work, nudge: true }) : setWork({ step: step + 1, store: { ...store, [cur]: store[cur] - need[cur] } }));
  // the top row follows the shelves: a digit that was uncapped is crossed out
  const top: Cell[] = digitCells(a, places).map((c, k) => {
    const p = places[k];
    const before = store[p] + (fromOnes.indexOf(p) < step ? need[p] : 0);
    return !solved && before !== start[p] ? { text: String(before), old: c.text || '0' } : c;
  });

  return (
    <div className={`scene columns order ${bw ? 'bw' : ''}`} data-testid="columns">
      <ul className="shelves" aria-label={t('honey.store')}>
        {places.map((p) => {
          const i = fromOnes.indexOf(p);
          const here = p === cur && !solved;
          // a bigger unit can be opened while a smaller shelf still needs it
          const canUncap = interactive && !solved && !!cur && i > step && short && store[p] > 0
            && (store[PLACES[PLACES.indexOf(p) + 1]] === 0 || i === step + 1);
          return (
            <li key={p} className={`shelf shelf-${p} ${here ? 'here' : ''} ${i < step ? 'done' : ''} ${store[p] === 0 ? 'empty' : ''}`} data-testid={`shelf-${p}`} data-n={store[p]}>
              <ShelfName place={p} />
              <span className="shelf-units"><Units place={p} n={store[p]} gone={here && !short ? need[p] : 0} /></span>
              <span className="shelf-count">
                {canUncap ? <button type="button" className="btn tiny" onClick={() => uncap(p)} data-testid={`uncap-${p}`}>{t(`honey.uncap.${p}`)}</button>
                  : i >= step && !solved ? <small>{t('honey.need', { n: need[p] })}</small> : null}
              </span>
            </li>
          );
        })}
      </ul>
      <Written places={places} op="-" top={top} bottom={digitCells(b, places)} carry={[]} result={solved ? digitCells(a - b, places) : places.map(() => ({ text: '' }))} />
      {interactive && !solved && cur && (
        <div className="scene-tools center">
          <button type="button" className="btn small" onClick={give} data-testid="give">{t(`honey.give.${cur}`, { n: need[cur] })}</button>
        </div>
      )}
      {!!work.nudge && short && <p className="scene-note" role="status">{t('honey.uncapFirst')}</p>}
      {interactive && !solved && !cur && <p className="scene-note" role="status">{t('honey.nowWriteLeft')}</p>}
    </div>
  );
}
