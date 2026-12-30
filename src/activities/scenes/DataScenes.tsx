import type { KeyboardEvent, ReactElement } from 'react';
import { arr, num, SOLUTION } from '../sceneTypes';
import type { SkinnedSceneProps } from './skins';
import { AXIS_STEPS, bundles, cap, iconOf, KEY_ICON, kind, ownIcons, pictureOf, totalOf, valueOf } from '../../engine/data';
import type { DataRow, QuestionInstance } from '../../engine/types';
import { useT } from '../../i18n/useT';

/** Peacock's garden count: a tally board, a wall of pictures, a table, and bars over a numbered side. */
const flip = (list: number[], i: number) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i]);

/** Tally marks from `x` on: four upright strokes and a fifth across them, then the single strokes. */
function strokes(n: number, x: number, y: number): ReactElement[] {
  const out: ReactElement[] = [];
  const [five, one] = bundles(n);
  for (let b = 0; b < five; b++) {
    for (let i = 0; i < 4; i++) out.push(<line key={`u${b}-${i}`} className="stroke" x1={x + 3 + i * 5} x2={x + 3 + i * 5} y1={y} y2={y + 18} />);
    out.push(<line key={`a${b}`} className="stroke across" x1={x} x2={x + 21} y1={y + 15} y2={y + 3} />);
    x += 27;
  }
  for (let i = 0; i < one; i++) out.push(<line key={`o${i}`} className="stroke" x1={x + 3 + i * 5} x2={x + 3 + i * 5} y1={y} y2={y + 18} />);
  return out;
}
const tallyWidth = (n: number): number => { const [five, one] = bundles(n); return Math.max(10, five * 27 + (one ? one * 5 + 1 : -6)); };

export function Tally({ n, say }: { n: number; say: string }) {
  const w = tallyWidth(n);
  return <svg className="tally-marks" viewBox={`0 0 ${w} 24`} width={w} height={24} role="img" aria-label={say}>{strokes(n, 0, 3)}</svg>;
}

/** The rows that are the answer, when the answer is one row, or two that are the same. */
const answerRows = (q: QuestionInstance, rows: DataRow[]): string[] => (q.answer.kind === 'choice' ? q.answer.value.split('+').filter((id) => rows.some((r) => r.id === id)) : []);

/** Visitors in the garden: every tap on one of the right kind makes a tally mark. */
export function WatchScene({ q, work, setWork, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'watch') return null;
  const { theme, items, target } = q.scene;
  const solved = reveal >= SOLUTION;
  const live = interactive && !solved;
  // the marks a child made stay after the answer is checked
  const mine = arr<number>(work.on).filter((i) => items[i] === target);
  const marked = solved ? items.flatMap((id, i) => (id === target ? [i] : [])) : mine;
  const oops = live && typeof work.oops === 'number' ? work.oops : -1;
  const tap = (i: number) => {
    if (items[i] !== target) { setWork({ ...work, oops: i }); return; }
    const next = flip(mine, i);
    setWork({ on: next });
    setResponse({ kind: 'number', value: next.length || null });
  };
  const [b, one] = bundles(marked.length);
  return (
    <div className={`scene watch ${bw ? 'bw' : ''}`} data-testid="watch" data-marks={marked.length} data-target={target}>
      <ul className="visitors" aria-label={t(`data.title.${theme}`)}>
        {items.map((id, i) => (
          <li key={i}>
            <button type="button" className={`visitor ${marked.includes(i) ? 'on' : ''} ${oops === i ? 'no' : ''} ${reveal >= 2 && !solved && id !== target ? 'pale' : ''}`} onClick={() => tap(i)} disabled={!live}
              aria-pressed={marked.includes(i)} aria-label={t(cap(kind(id)))} data-kind={id} data-testid={`visitor-${i}`}><span aria-hidden>{iconOf(theme, id)}</span></button>
          </li>
        ))}
      </ul>
      {/* on paper there is only the picture to count */}
      {(interactive || solved || marked.length > 0) && <p className="tally-board"><strong>{t(cap(kind(target)))}</strong><Tally n={marked.length} say={t('tally.say', { b, one })} /></p>}
      {live && <p className="scene-note" role="status">{oops >= 0 ? t('watch.other', { c: kind(items[oops]) }) : marked.length ? '\u00a0' : t('watch.start')}</p>}
    </div>
  );
}

/** One set of counts as tally marks, pictures, numbers or bars. */
export function ChartScene(props: SkinnedSceneProps) {
  if (props.q.scene.type !== 'chart') return null;
  return props.q.scene.show === 'bars' ? <BarGraph {...props} /> : <RowChart {...props} />;
}

/** Rows under each other: a name, and then its marks, its pictures or its number. */
function RowChart({ q, work, setWork, response, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'chart') return null;
  const { show, theme, rows, pick, fill, hide, say } = q.scene;
  const key = q.scene.key ?? 1;
  const solved = reveal >= SOLUTION;
  const live = interactive && !solved && !!fill;
  const right = say ? [] : answerRows(q, rows);
  const lit = (id: string) => (reveal >= 1 && pick.includes(id)) || (solved && right.includes(id));
  const chosen = q.answer.kind !== 'choice' ? null : solved ? q.answer.value : response?.kind === 'choice' ? response.value : null;
  // the pictures a child put up stay after the answer is checked
  const mine = Math.max(0, Math.min(12, num(work.n)));
  const put = solved && fill ? valueOf(rows, fill) / key : mine;
  const set = (n: number) => { setWork({ ...work, n }); setResponse({ kind: 'number', value: n || null }); };
  const pictures = (r: DataRow) => {
    const n = r.id === fill ? put : r.value / key;
    const whole = Math.floor(n);
    const half = n > whole;
    const icon = pictureOf(theme, r.id, key);
    // counting along a row in steps of the key: under the child's own pictures with the second hint, and in the solution
    const counted = key > 1 && (solved ? pick.includes(r.id) : reveal >= 2 && r.id === fill);
    return (
      <span className="pics" role="img" aria-label={t(half ? 'pics.sayHalf' : 'pics.say', { n: whole })}>
        {Array.from({ length: whole }, (_, i) => <span key={i} className="pic" aria-hidden>{icon}{counted && <small>{(i + 1) * key}</small>}</span>)}
        {half && <span className="pic half" aria-hidden><i>{icon}</i>{counted && <small>{r.value}</small>}</span>}
      </span>
    );
  };
  return (
    <div className={`scene chart show-${show} ${show === 'pictures' && key === 1 ? 'one-each' : ''} ${fill ? 'fill' : ''} ${bw ? 'bw' : ''}`} data-testid="chart" {...(fill ? { 'data-put': put } : {})}>
      <p className="chart-title">{t(`data.title.${theme}`)}</p>
      <table>
        {show !== 'pictures' && <thead><tr><td /><th scope="col">{t(`chart.col.${show}`)}</th></tr></thead>}
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className={lit(r.id) ? 'lit' : ''} data-row={r.id}>
              <th scope="row"><span className="row-head">{ownIcons(theme) && (show !== 'pictures' || key > 1) && <span className="row-icon" aria-hidden>{iconOf(theme, r.id)}</span>}<span className="row-name">{t(cap(kind(r.id)))}</span></span></th>
              <td>
                {show === 'tally' && <Tally n={r.value} say={t('tally.say', { b: bundles(r.value)[0], one: bundles(r.value)[1] })} />}
                {show === 'pictures' && pictures(r)}
                {show === 'table' && (r.id === hide && !solved ? <span className="leaf" role="img" aria-label={t('chart.covered')}>🍃</span> : <b className="num">{r.value}</b>)}
              </td>
            </tr>
          ))}
          {hide && <tr className="total"><th scope="row">{t('chart.total')}</th><td><b className="num">{totalOf(rows)}</b></td></tr>}
        </tbody>
      </table>
      {say && (
        <ol className="chart-says">
          {say.map((x, i) => (
            <li key={x.id} className={`${chosen === x.id ? 'on' : ''} ${solved && chosen !== x.id ? 'gone' : ''}`}>
              <button type="button" onClick={() => setResponse({ kind: 'choice', value: x.id })} disabled={!interactive} aria-pressed={chosen === x.id} data-testid={`pick-${x.id}`}><b aria-hidden>{'ABC'[i]}</b><span>{t(x.text)}</span></button>
            </li>
          ))}
        </ol>
      )}
      {show === 'pictures' && key > 1 && <p className="chart-key" aria-label={t('chart.keySay', { n: key, unit: t(`data.unit.${theme}`) })}><b>{t('chart.key')}:</b> <span aria-hidden>{KEY_ICON[theme]}</span> = {key} {t(`data.unit.${theme}`)}</p>}
      {live && (
        <div className="scene-tools center">
          <button type="button" className="btn small" onClick={() => set(mine + 1)} disabled={mine >= 12} data-testid="pic-more">＋ {t('pics.more')}</button>
          <button type="button" className="btn small secondary" onClick={() => set(mine - 1)} disabled={mine <= 0} data-testid="pic-less">{t('pics.less')}</button>
        </div>
      )}
    </div>
  );
}

/** Bars over a side with ten steps. Every bar is drawn from its number, so its top is exactly where it should be. */
function BarGraph({ q, work, setWork, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'chart') return null;
  const { theme, rows, pick, fill } = q.scene;
  const step = q.scene.step ?? 1;
  const solved = reveal >= SOLUTION;
  const live = interactive && !solved && !!fill;
  const right = answerRows(q, rows);
  const lit = (id: string) => (reveal >= 1 && pick.includes(id)) || (solved && right.includes(id));
  // one step of the side; a graph with a bar to raise is a little lower, so that it fits above the answer buttons
  const U = fill ? 14 : 15;
  const L = 34; // room for the numbers on the side
  const TOP = 12;
  const COL = rows.length > 4 ? 56 : 64;
  const W = L + rows.length * COL + 6;
  const base = TOP + AXIS_STEPS * U;
  const H = base + (fill ? 58 : 32);
  const Y = (v: number) => base - (v / step) * U;
  const X = (i: number) => L + i * COL + COL / 2;
  // the bar a child raised stays after the answer is checked
  const mine = Math.max(0, Math.min(AXIS_STEPS, num(work.h)));
  const top = (r: DataRow) => (r.id === fill && !solved ? mine * step : r.value);
  const go = (k: number) => { setWork({ ...work, h: k }); setResponse({ kind: 'number', value: k ? k * step : null }); };
  const onKey = (k: number) => (e: KeyboardEvent<SVGRectElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(k); } };
  const name = (id: string) => t(cap(kind(id)));
  const list = rows.map((r) => `${name(r.id)} ${r.id === fill && !solved ? '?' : r.value}`).join(', ');
  return (
    <div className={`scene chart show-bars ${fill ? 'fill' : ''} ${live ? 'live' : ''} ${bw ? 'bw' : ''}`} data-testid="chart" {...(fill ? { 'data-put': solved ? valueOf(rows, fill) : mine * step } : {})}>
      <p className="chart-title">{t(`data.title.${theme}`)}</p>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('graph.say', { title: t(`data.title.${theme}`), list })} style={{ maxWidth: W * (fill ? 1 : 1.12) }}>
        {Array.from({ length: AXIS_STEPS + 1 }, (_, k) => (
          <g key={k}>
            <line className={`gridline ${k === 0 ? 'ground' : ''}`} x1={L} x2={W - 4} y1={Y(k * step)} y2={Y(k * step)} />
            <text className="axis-num" x={L - 6} y={Y(k * step) + 4}>{k * step}</text>
          </g>
        ))}
        <line className="gridline ground" x1={L} x2={L} y1={TOP - 6} y2={base} />
        {rows.map((r, i) => {
          const h = top(r);
          // with the second hint a line runs from the top of the bar to the numbers on the side
          const guide = lit(r.id) && h > 0 && (solved || reveal >= 2);
          return (
            <g key={r.id} className={`bar-col ${lit(r.id) ? 'lit' : ''}`}>
              <rect className={`col-bar ${r.id === fill ? 'mine' : ''}`} x={X(i) - 15} width={30} y={Y(h)} height={base - Y(h)} data-row={r.id} />
              {guide && <line className="guide" x1={L} x2={X(i) - 15} y1={Y(h)} y2={Y(h)} />}
              {solved && lit(r.id) && <text className="bar-value" x={X(i)} y={Y(h) - 4}>{h}</text>}
              {ownIcons(theme) ? <text className="bar-icon" x={X(i)} y={base + 22} aria-hidden>{iconOf(theme, r.id)}</text> : <text className="bar-name" x={X(i)} y={base + 19}>{t(`data.s.${r.id}`)}</text>}
              {fill && <g className={`under-tally ${reveal >= 1 && r.id === fill ? 'lit' : ''}`}>{strokes(r.value, X(i) - tallyWidth(r.value) / 2, base + 32)}</g>}
              {live && r.id === fill && Array.from({ length: AXIS_STEPS + 1 }, (_, k) => (
                <rect key={k} className="level-hit" x={X(i) - COL / 2 + 2} width={COL - 4} y={Y(k * step) - U / 2} height={U} role="button" tabIndex={0} aria-label={t('graph.level', { n: k * step })} onClick={() => go(k)} onKeyDown={onKey(k)} data-testid={`level-${k}`} />
              ))}
            </g>
          );
        })}
      </svg>
      {/* the arrows stand beside the graph, so that the whole of it stays above the answer buttons on a phone */}
      {live && (
        <div className="scene-tools">
          <button type="button" className="btn arrow" onClick={() => go(mine + 1)} disabled={mine >= AXIS_STEPS} aria-label={t('graph.up')} data-testid="bar-up">▲</button>
          <button type="button" className="btn arrow secondary" onClick={() => go(mine - 1)} disabled={mine <= 0} aria-label={t('graph.down')} data-testid="bar-down">▼</button>
        </div>
      )}
      {ownIcons(theme) && <ul className="chart-legend">{rows.map((r) => <li key={r.id} className={lit(r.id) ? 'lit' : ''}><span aria-hidden>{iconOf(theme, r.id)}</span> {name(r.id)}</li>)}</ul>}
    </div>
  );
}
