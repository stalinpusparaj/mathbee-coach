import type { KeyboardEvent } from 'react';
import { arr, num, rec, SOLUTION } from '../sceneTypes';
import type { SkinnedSceneProps } from './skins';
import { sumOf } from '../../engine/math';
import { fracName, sharesOf, TREATS } from '../../engine/fractions';
import type { WholeShape } from '../../engine/types';
import { Frac } from '../../components/Frac';
import { useT } from '../../i18n/useT';

/** Bear's honey bakery: cakes, honey bars, trays and jars in equal parts; the way from the hive to the flower. */
const INK = '#3d2b1f';
const HOT = '#c9472b';
const FRIENDS = ['🐰', '🐸', '🐿️', '🦔', '🦉', '🐧', '🐘', '🐝'];
const equal = (d: number): number[] => Array<number>(d).fill(1 / d);
const flip = (list: number[], i: number) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i]);

interface Part { d: string; x: number; y: number }
/** The outline of every part and the middle of it, for a label. */
function partsOf(shape: WholeShape, shares: number[]): { box: string; parts: Part[]; frame?: string } {
  const n = shares.length;
  if (shape === 'circle') {
    const R = 92;
    const at = (turn: number, r: number): [number, number] => [100 + r * Math.sin(turn * 2 * Math.PI), 100 - r * Math.cos(turn * 2 * Math.PI)];
    let from = 0;
    return {
      box: '0 0 200 200',
      parts: shares.map((s) => {
        const [x1, y1] = at(from, R);
        const [x2, y2] = at(from + s, R);
        const [x, y] = n === 1 ? [100, 100] : at(from + s / 2, n > 8 ? 68 : 56);
        const d = n === 1 ? `M100 8 A${R} ${R} 0 1 1 99.9 8 Z` : `M100 100 L${x1.toFixed(2)} ${y1.toFixed(2)} A${R} ${R} 0 ${s > 0.5 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
        from += s;
        return { d, x, y };
      }),
    };
  }
  if (shape === 'grid') {
    const cols = n / 2;
    return { box: `0 0 ${cols * 58 + 8} 124`, parts: shares.map((_, i) => { const x = 4 + (i % cols) * 58; const y = 4 + Math.floor(i / cols) * 58; return { d: `M${x} ${y} h58 v58 h-58 Z`, x: x + 29, y: y + 29 }; }) };
  }
  if (shape === 'jar') {
    const h = 196 / n;
    return {
      box: '0 0 150 236', frame: 'M24 8 H126 V212 Q126 228 110 228 H40 Q24 228 24 212 Z',
      parts: shares.map((_, i) => { const y = 220 - (i + 1) * h; return { d: `M30 ${y.toFixed(2)} h90 v${h.toFixed(2)} h-90 Z`, x: 75, y: y + h / 2 }; }),
    };
  }
  let from = 0;
  return { box: '0 0 300 64', parts: shares.map((s) => { const x = 4 + 292 * from; const w = 292 * s; from += s; return { d: `M${x.toFixed(2)} 4 h${w.toFixed(2)} v56 h-${w.toFixed(2)} Z`, x: x + w / 2, y: 32 }; }) };
}

/**
 * One whole in parts. `look` gives each part its class (on, g0–g2, used) and `label` what is written in it.
 * On paper the colours become three greys, and a part that is gone always carries a cross.
 */
function Whole({ shape, shares, look, label, onTap, name, small, flat }: { shape: WholeShape; shares: number[]; look: (i: number) => string; label?: (i: number) => string | number | null; onTap?: (i: number) => void; name: string; small?: boolean; /** a bar that keeps its height however wide it is */ flat?: boolean }) {
  const { box, parts, frame } = partsOf(shape, shares);
  const key = (i: number) => (e: KeyboardEvent<SVGPathElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap?.(i); } };
  return (
    <svg className={`whole ${shape} ${small ? 'small' : ''} ${flat ? 'flat' : ''}`} viewBox={box} role="img" aria-label={name} {...(flat ? { preserveAspectRatio: 'none' } : {})} style={shape === 'grid' && !small ? { maxWidth: Math.max(150, (shares.length / 2) * 54) } : undefined}>
      {parts.map((p, i) => {
        const cls = look(i);
        const text = label?.(i);
        return (
          <g key={i}>
            <path d={p.d} className={`part ${cls}`} {...(onTap ? { role: 'button', tabIndex: 0, 'aria-label': String(i + 1), 'aria-pressed': cls !== '', onClick: () => onTap(i), onKeyDown: key(i), 'data-testid': `part-${i}` } : {})} />
            {cls === 'used' && <path className="cross" d={`M${p.x - 7} ${p.y - 7} l14 14 M${p.x + 7} ${p.y - 7} l-14 14`} />}
            {text !== null && text !== undefined && cls !== 'used' && <text x={p.x} y={p.y + 5} className="part-label">{text}</text>}
          </g>
        );
      })}
      {frame && <path d={frame} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />}
    </svg>
  );
}

/** A cake to cut for friends, parts to colour, or a picture with some parts coloured or gone. */
export function PartsScene({ q, work, setWork, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'parts') return null;
  const { shape, d, groups, mode, start = 0, used } = q.scene;
  const solved = reveal >= SOLUTION;
  const live = interactive && !solved;
  const name = t('parts.whole', { d });

  if (mode === 'cut') {
    // the knife only cuts fair shares: every press makes one more piece, all of the same size
    const pieces = live ? Math.max(1, Math.min(12, num(work.n, 1))) : d;
    const state = pieces === 1 ? 'start' : pieces === d ? 'fair' : pieces < d ? 'few' : 'many';
    return (
      <div className={`scene parts cut ${shape} ${live ? 'live' : ''} ${bw ? 'bw' : ''}`} data-testid="parts" data-pieces={pieces}>
        <Whole shape={shape} shares={equal(pieces)} look={() => ''} label={solved ? () => `1/${d}` : undefined} name={t('parts.whole', { d: pieces })} />
        {live && (
          <div className="scene-tools center">
            <button type="button" className="btn small" onClick={() => setWork({ ...work, n: pieces + 1 })} disabled={pieces >= 12} data-testid="cut-more">✂️ {t('cut.more')}</button>
            <button type="button" className="btn small secondary" onClick={() => setWork({ ...work, n: pieces - 1 })} disabled={pieces <= 1} data-testid="cut-less">{t('cut.less')}</button>
          </div>
        )}
        <ul className="friends" aria-label={t('cut.friends', { d })}>{FRIENDS.slice(0, d).map((f, i) => <li key={i} className={pieces === d ? 'fed' : ''} aria-hidden>{f}</li>)}</ul>
        {live && <p className={`scene-note cut-say ${state}`} role="status">{t(`cut.${state}`)}</p>}
      </div>
    );
  }

  const k = sumOf(groups);
  /** which coloured run a part belongs to, or −1 */
  const run = (i: number): number => { const at = (i - start + d) % d; let edge = 0; for (let g = 0; g < groups.length; g++) { edge += groups[g]; if (at < edge) return g; } return -1; };
  const mine = arr<number>(work.on);
  // a helping picture gets one run of colour with each hint; a picture to colour stays the child's own
  const shown = mode === 'show' || solved ? groups.length : mode !== 'tool' ? 0 : reveal >= 2 ? groups.length : groups.length > 1 ? Math.min(reveal, 1) : 0;
  // what the child coloured stays after the answer is checked; it can only be changed while the question is open
  const own = mode !== 'show' && shown === 0;
  const byHand = own && live;
  const tap = (i: number) => { const next = flip(mine, i); setWork({ ...work, on: next }); if (mode === 'shade') setResponse({ kind: 'number', value: next.length || null }); };
  const look = (i: number): string => {
    if (own) return mine.includes(i) ? 'on' : '';
    const g = run(i);
    return g < 0 || g >= shown ? '' : used ? 'used' : groups.length > 1 ? `g${g}` : 'on';
  };
  // the top number that is asked for: the coloured parts, or the rest
  const want = q.answer.kind === 'fields' ? q.answer.fields[0].value : q.answer.kind === 'choice' ? Number(/^f(\d+)_/.exec(q.answer.value)?.[1] ?? k) : k;
  const rest = mode === 'show' && want !== k;
  // numbers are always written in the order a child counts: from the first part on
  const asked = (i: number) => (rest ? run(i) < 0 : run(i) >= 0);
  const label = (i: number): string | number | null => {
    if (solved) return asked(i) ? Array.from({ length: i + 1 }, (_, j) => j).filter(asked).length : null;
    if (mode === 'shade') return reveal >= 2 && mine.includes(i) ? mine.indexOf(i) + 1 : null;
    // a hint numbers every part, so that the last number is the bottom number; parts with a cross keep their cross
    return mode === 'show' && reveal >= 1 && !used ? i + 1 : null;
  };
  return (
    <div className={`scene parts ${mode} ${q.answer.kind === 'fields' ? 'typed' : ''} ${bw ? 'bw' : ''}`} data-testid="parts" data-on={own ? mine.length : k}>
      <Whole shape={shape} shares={equal(d)} look={look} label={label} onTap={byHand ? tap : undefined} name={mode === 'show' ? `${name} ${t(used ? 'parts.gone' : 'parts.coloured', { k })}` : name} />
      {solved && <p className="frac-answer"><Frac n={mode === 'shade' ? k : want} d={d} label={t(fracName(mode === 'shade' ? k : want, d))} /></p>}
      {byHand && mode === 'tool' && <p className="scene-note">{t('parts.try')}</p>}
    </div>
  );
}

/** Four pictures with letters: tap the one that is asked for. */
export function FiguresScene({ q, response, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'figures') return null;
  const { items, fade } = q.scene;
  const solved = reveal >= SOLUTION;
  const right = q.answer.kind === 'choice' ? q.answer.value : '';
  const picked = solved ? right : response?.kind === 'choice' ? response.value : null;
  return (
    <div className={`scene figures ${bw ? 'bw' : ''}`} data-testid="figures">
      <ul>
        {items.map((it, i) => {
          const off = solved ? it.id !== right : reveal >= 2 && fade.includes(it.id);
          return (
            <li key={it.id} className={`${picked === it.id ? 'on' : ''} ${off ? 'gone' : ''}`}>
              <button type="button" onClick={() => setResponse({ kind: 'choice', value: it.id })} disabled={!interactive} aria-pressed={picked === it.id} data-pitch={i} data-testid={`pick-${it.id}`}>
                <Whole small shape={it.shape} shares={sharesOf(it)} look={(p) => ((p - (it.start ?? 0) + it.d) % it.d < it.k ? 'on' : '')} name={`${'ABCD'[i]}: ${t('parts.cut', { d: it.d })}`} />
                <b aria-hidden>{'ABCD'[i]}</b>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** A fraction written big. When the child writes it, the two numbers appear here as they are typed. */
export function FracScene({ q, response, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'frac') return null;
  const { n, d, ask } = q.scene;
  const solved = reveal >= SOLUTION;
  const writing = ask === 'write' || ask === 'build';
  const typed = response?.kind === 'fields' ? response.values : {};
  const top = writing && !solved ? typed.n ?? '' : n;
  const bottom = writing && !solved ? typed.d ?? '' : d;
  const picture = (solved || reveal >= 2) && n < d && (ask === 'write' || ask === 'say');
  return (
    <div className={`scene frac-card ask-${ask} ${bw ? 'bw' : ''}`} data-testid="frac">
      {ask === 'write' && <p className="frac-words">{t(fracName(n, d))}</p>}
      <p className="frac-row">
        <Frac className={`big ${writing && !solved ? 'boxes' : ''}`} n={top} d={bottom} label={writing && !solved ? t('frac.yours') : `${n}/${d}`} />
        {solved && <span className="frac-tags"><span>← {t('frac.numerator')}</span><span>← {t('frac.denominator')}</span></span>}
      </p>
      {picture && <Whole small shape="bar" shares={equal(d)} look={(i) => (i < n ? 'on' : '')} name={t('parts.whole', { d })} />}
    </div>
  );
}

/** Honey bars of the same length, one under the other. The child may colour them to compare. */
export function BarsScene({ q, work, setWork, response, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'bars') return null;
  const { items } = q.scene;
  const solved = reveal >= SOLUTION;
  const live = interactive && !solved;
  const pick = q.answer.kind === 'choice';
  const right = q.answer.kind === 'choice' ? q.answer.value : null;
  const picked = solved ? right : response?.kind === 'choice' ? response.value : null;
  const order = q.answer.kind === 'order' ? (solved ? q.answer.value : response?.kind === 'order' ? response.value : []) : [];
  const filled = solved || reveal >= 2;
  const mine = rec<number[]>(work.on);
  const tap = (id: string) => (i: number) => setWork({ ...work, on: { ...mine, [id]: flip(mine[id] ?? [], i) } });
  const card = (id: string, face: React.ReactNode, cls = '') => (pick
    ? <button type="button" className={`bar-card ${cls} ${picked === id ? 'on' : ''}`} onClick={() => setResponse({ kind: 'choice', value: id })} disabled={!interactive} aria-pressed={picked === id} data-testid={`pick-${id}`}>{face}</button>
    : <div className={`bar-card ${order.includes(id) ? 'on' : ''}`}>{face}{order.includes(id) && <b className="badge num">{order.indexOf(id) + 1}</b>}</div>);
  return (
    <div className={`scene bars ${bw ? 'bw' : ''}`} data-testid="bars">
      <ul>
        {items.map((it) => (
          <li key={it.id}>
            {card(it.id, <Frac n={it.n} d={it.d} label={`${it.n}/${it.d}`} />)}
            <Whole flat shape="bar" shares={equal(it.d)} look={(i) => ((filled ? i < it.n : (mine[it.id] ?? []).includes(i)) ? 'on' : '')} onTap={live && !filled ? tap(it.id) : undefined} name={t('parts.whole', { d: it.d })} />
          </li>
        ))}
      </ul>
      {pick && <p className="same-card">{card('same', <strong>{t('a09.same')}</strong>, 'same')}</p>}
      {live && !filled && pick && <p className="scene-note">{t('bars.try')}</p>}
    </div>
  );
}

/** The way from the hive (0) to the flower (1) in equal steps. */
export function PathScene({ q, work, setWork, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'path') return null;
  const { steps, n, d, mode } = q.scene;
  const solved = reveal >= SOLUTION;
  const target = (n * steps) / d;
  const live = interactive && !solved && mode === 'fly';
  const at = mode === 'read' || solved ? target : Math.max(0, Math.min(steps, num(work.at)));
  const X = (i: number) => 34 + (i * 272) / steps;
  const go = (i: number) => { setWork({ ...work, at: i }); setResponse({ kind: 'number', value: i > 0 ? i : null }); };
  const key = (i: number) => (e: KeyboardEvent<SVGCircleElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } };
  const group = steps / d; // small steps in one part of the fraction
  const counted = solved || (reveal >= 1 && mode === 'read') || (reveal >= 2 && mode === 'fly');
  const flown = solved || (reveal >= 2 && mode === 'read') ? target : 0;
  return (
    <div className={`scene path ${bw ? 'bw' : ''}`} data-testid="path" data-at={at}>
      <svg viewBox="0 0 340 128" role="img" aria-label={t('path.label', { steps })}>
        <line x1={X(0)} x2={X(steps)} y1="84" y2="84" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        {Array.from({ length: flown }, (_, i) => <path key={i} d={`M${X(i)} 80 Q${(X(i) + X(i + 1)) / 2} 56 ${X(i + 1)} 80`} fill="none" stroke={bw ? INK : HOT} strokeWidth="2.4" />)}
        {Array.from({ length: steps + 1 }, (_, i) => {
          const major = reveal >= 1 && group > 1 && i % group === 0;
          return <line key={i} x1={X(i)} x2={X(i)} y1={major ? 66 : 73} y2={major ? 102 : 95} stroke={major && !bw ? HOT : INK} strokeWidth={i === 0 || i === steps || major ? 3.4 : 2} />;
        })}
        {counted && Array.from({ length: steps }, (_, i) => <text key={i} x={(X(i) + X(i + 1)) / 2} y="110" className={`path-step ${i < target && (solved || mode === 'read') ? 'done' : ''}`}>{i + 1}</text>)}
        {reveal >= 1 && !counted && mode === 'fly' && group === 1 && <text x={(X(0) + X(1)) / 2} y="110" className="path-step done">1/{steps}</text>}
        <text x={X(0)} y="124" className="path-end">0</text>
        <text x={X(steps)} y="124" className="path-end">1</text>
        <text x={X(0)} y="64" className="path-icon" aria-hidden>🍯</text>
        <text x={X(steps)} y="64" className="path-icon" aria-hidden>🌼</text>
        <text x={X(at)} y={at === 0 || at === steps ? 34 : 62} className="path-bee" aria-hidden>🐝</text>
        {live && Array.from({ length: steps + 1 }, (_, i) => <circle key={i} cx={X(i)} cy="84" r="13" className={`mark-hit ${i === at ? 'here' : ''}`} role="button" tabIndex={0} aria-label={t('path.mark', { i })} onClick={() => go(i)} onKeyDown={key(i)} data-testid={`mark-${i}`} />)}
      </svg>
      {live && <p className="scene-note" role="status">{t(at === 0 ? 'path.start' : 'path.there', { at })}</p>}
      {solved && <p className="frac-answer"><Frac n={n} d={d} label={t(fracName(n, d))} /></p>}
    </div>
  );
}

/** Many small tiles. A hint rings the equal groups; the child colours tiles until the fraction is shown. */
export function SetScene({ q, work, setWork, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'set') return null;
  const { total, cols, n, d, mode } = q.scene;
  const solved = reveal >= SOLUTION;
  const per = total / d;
  const live = interactive && !solved && mode === 'shade';
  const mine = arr<number>(work.on);
  const on = (i: number) => (solved ? Math.floor(i / per) < n : mine.includes(i));
  const tap = (i: number) => { const next = flip(mine, i); setWork({ ...work, on: next }); setResponse({ kind: 'number', value: next.length || null }); };
  return (
    <div className={`scene tile-set ${solved || reveal >= 1 ? 'ringed' : ''} ${bw ? 'bw' : ''}`} data-testid="set" data-on={solved ? n * per : mine.length}>
      <ul style={{ gridTemplateColumns: `repeat(${cols / per}, max-content)` }} aria-label={t('set.label', { total })}>
        {Array.from({ length: d }, (_, g) => (
          <li key={g} className={solved && g < n ? 'taken' : ''}>
            {Array.from({ length: per }, (_, j) => {
              const i = g * per + j;
              return <button key={i} type="button" className={`cell ${on(i) ? 'on' : ''}`} onClick={() => tap(i)} disabled={!live} aria-pressed={on(i)} aria-label={t('set.tile', { i: i + 1 })} data-testid={`cell-${i}`} />;
            })}
          </li>
        ))}
      </ul>
      {live && <p className="scene-note" role="status">{t('set.count', { n: mine.length })}</p>}
      {solved && <p className="unit-sum">{n} × {per} = {n * per}</p>}
    </div>
  );
}

/** Treats are dealt onto plates, one to each plate with every press, until the pile is gone. */
export function PlatesScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'plates') return null;
  const { total, plates, take, item } = q.scene;
  const solved = reveal >= SOLUTION;
  const per = total / plates;
  const live = interactive && !solved;
  const rounds = solved ? per : Math.max(0, Math.min(per, num(work.rounds)));
  const left = total - rounds * plates;
  const icon = TREATS[item];
  return (
    <div className={`scene plates ${bw ? 'bw' : ''}`} data-testid="plates" data-rounds={rounds}>
      <p className="treat-pile" role="img" aria-label={t('plates.pile', { n: left })}>{left > 0 ? Array.from({ length: left }, (_, i) => <span key={i} aria-hidden>{icon}</span>) : <small>{t('plates.empty')}</small>}</p>
      <ul aria-label={t('plates.label', { d: plates })}>
        {Array.from({ length: plates }, (_, p) => (
          <li key={p} className={(solved || reveal >= 2) && left === 0 && p < take ? 'taken' : ''}>
            <span className="plate">{Array.from({ length: rounds }, (_, i) => <i key={i} aria-hidden>{icon}</i>)}</span>
            {solved && <small>{per}</small>}
          </li>
        ))}
      </ul>
      {live && (
        <div className="scene-tools center">
          <button type="button" className="btn small" onClick={() => setWork({ ...work, rounds: rounds + 1 })} disabled={left === 0} data-testid="deal">{t('plates.deal')}</button>
          <button type="button" className="btn small secondary" onClick={() => setWork({ ...work, rounds: rounds - 1 })} disabled={rounds === 0}>{t('ui.undo')}</button>
        </div>
      )}
      {live && <p className="scene-note" role="status">{t(left === 0 ? 'plates.done' : rounds ? 'plates.more' : 'plates.start')}</p>}
    </div>
  );
}
