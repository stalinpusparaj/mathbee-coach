import { useRef, type PointerEvent } from 'react';
import { arr, num, SOLUTION } from '../sceneTypes';
import type { SkinnedSceneProps } from './skins';
import { sumOf } from '../../engine/math';
import { amount, BAGS, fewest, hopsUp, inSmall, measure, measureOf, PER, SMALL_OF, split, THINGS } from '../../engine/measures';
import { msg, type BigUnit, type Measure, type RulerItem, type ThingId } from '../../engine/types';
import { Sprite } from '../../components/art';
import { useT } from '../../i18n/useT';

/** Elephant's mango farm: a ruler, a kitchen scale, a balance, a jug, and sums with two units. */
const INK = '#3d2b1f';
const HOT = '#c9472b';
const WATER = '#7cc7e8';

// ---------- length ----------
/** Drawn exactly from end to end: nothing sticks out that could be measured by mistake. */
function Ruled({ item, x, w, bw }: { item: RulerItem; x: number; w: number; bw?: boolean }) {
  const fill = (c: string) => (bw ? '#fff' : c);
  const line = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  const end = x + w;
  switch (item) {
    case 'pencil': return (
      <g {...line}>
        <rect x={x} y="16" width="9" height="20" rx="2" fill={fill('#f29bb0')} />
        <rect x={x + 9} y="16" width={w - 25} height="20" fill={fill('#ffcf4a')} />
        <path d={`M${end - 16} 16 L${end} 26 L${end - 16} 36 Z`} fill={fill('#f6dfb8')} />
        <path d={`M${end - 5} 22.9 L${end} 26 L${end - 5} 29.1 Z`} fill={INK} />
      </g>
    );
    case 'ribbon': return <g {...line}><rect x={x} y="17" width={w} height="18" fill={fill('#e8718f')} /><path d={`M${x} 26 H${end}`} strokeDasharray="5 4" strokeWidth="1.2" /></g>;
    case 'leaf': return <g {...line}><path d={`M${x} 26 Q${x + w / 2} -2 ${end} 26 Q${x + w / 2} 54 ${x} 26 Z`} fill={fill('#8ccb6a')} /><path d={`M${x} 26 H${end}`} strokeWidth="1.2" /></g>;
    case 'stick': return <g {...line}><rect x={x} y="19" width={w} height="14" rx="4" fill={fill('#b98a5a')} /><path d={`M${x + w * 0.3} 19 v14 M${x + w * 0.65} 19 v14`} strokeWidth="1" /></g>;
  }
}

/** A thing over a ruler. The child slides it to 0 (dragging or with the arrows), or counts from mark to mark. */
export function RulerScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  const svg = useRef<SVGSVGElement>(null);
  const grab = useRef<{ x: number; at: number } | null>(null);
  if (q.scene.type !== 'ruler') return null;
  const { item, length, start, max, slide } = q.scene;
  const solved = reveal >= SOLUTION;
  const from = slide ? 0 : start - 1;
  // on paper, and in the solution, the thing already lies at 0
  const at = !slide ? start : solved || !interactive ? 0 : num(work.at, start);
  const U = 24;
  const X = (v: number) => 18 + (v - from) * U;
  const W = X(max) + 18;
  const move = (to: number) => { const next = Math.max(0, Math.min(max - length, to)); if (next !== at) setWork({ ...work, at: next }); };
  const drag = slide && interactive && !solved ? {
    onPointerDown: (e: PointerEvent<SVGGElement>) => { grab.current = { x: e.clientX, at }; e.currentTarget.setPointerCapture?.(e.pointerId); },
    onPointerMove: (e: PointerEvent<SVGGElement>) => { const g = grab.current; const px = svg.current?.getBoundingClientRect().width; if (g && px) move(g.at + Math.round(((e.clientX - g.x) * W) / px / U)); },
    onPointerUp: () => { grab.current = null; },
    onPointerCancel: () => { grab.current = null; },
    style: { cursor: 'grab', touchAction: 'none' as const },
  } : {};
  const steps = solved || (reveal >= 2 && !slide);
  return (
    <div className={`scene ruler ${bw ? 'bw' : ''}`} data-testid="ruler" data-at={at}>
      <svg ref={svg} viewBox={`0 0 ${W} 112`} role="img" aria-label={t('ruler.label', { item: msg(`ruled.${item}`), a: at, b: at + length })}>
        {[at, at + length].map((v, i) => <line key={i} x1={X(v)} x2={X(v)} y1="26" y2="62" stroke={reveal >= 1 && (i === 0 ? reveal >= 1 : reveal >= 2) ? HOT : INK} strokeWidth={reveal >= 1 ? 2 : 1} strokeDasharray="4 3" />)}
        <g {...drag} data-testid="ruled"><rect x={X(at)} y="2" width={length * U} height="50" fill="rgba(0,0,0,0.001)" /><Ruled item={item} x={X(at)} w={length * U} bw={bw} /></g>
        {slide
          ? <rect x="3" y="62" width={W - 6} height="44" rx="5" fill={bw ? '#fff' : '#ffe9a8'} stroke={INK} strokeWidth="1.8" />
          : <path d={`M10 62 H${W - 5} V106 H6 L12 95 L4 84 L13 73 Z`} fill={bw ? '#fff' : '#ffe9a8'} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />}
        {steps && Array.from({ length }, (_, i) => (
          <g key={i}><rect x={X(at + i) + 1} y="63.5" width={U - 2} height="15" fill={bw ? '#ddd' : i % 2 ? '#ffc46b' : '#ff9f6b'} /><text x={X(at + i) + U / 2} y="75" className="ruler-step">{i + 1}</text></g>
        ))}
        {Array.from({ length: max - from + 1 }, (_, i) => from + i).map((v) => (
          <g key={v}>
            <line x1={X(v)} x2={X(v)} y1="62" y2="80" stroke={INK} strokeWidth="1.8" />
            {v < max && <line x1={X(v) + U / 2} x2={X(v) + U / 2} y1="62" y2="71" stroke={INK} strokeWidth="1" />}
            <text x={X(v)} y="95" className={`ruler-num ${(reveal >= 1 && v === (slide ? 0 : start)) || (reveal >= 2 && v === at + length) ? 'here' : ''}`}>{v}</text>
          </g>
        ))}
      </svg>
      {slide && interactive && !solved && (
        <div className="scene-tools center">
          <button type="button" className="btn small secondary" onClick={() => move(at - 1)} disabled={at <= 0} aria-label={t('ruler.left')} data-testid="slide-left">◀</button>
          <span className="scene-note">{t(at === 0 ? 'ruler.atZero' : 'ruler.slide')}</span>
          <button type="button" className="btn small secondary" onClick={() => move(at + 1)} disabled={at >= max - length} aria-label={t('ruler.right')} data-testid="slide-right">▶</button>
        </div>
      )}
    </div>
  );
}

// ---------- weight ----------
/** A kitchen scale from 0 to 1000 g. With a goal, the way still to go is drawn along the rim. */
export function DialScene({ q, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'dial') return null;
  const { item, grams, named, goal } = q.scene;
  const solved = reveal >= SOLUTION;
  const at = (g: number, r: number): [number, number] => { const a = ((-135 + (270 * g) / 1000) * Math.PI) / 180; return [120 + r * Math.sin(a), 142 - r * Math.cos(a)]; };
  const lo = Math.floor(grams / named) * named;
  const arc = (a: number, b: number, r: number) => { const [x, y] = at(a, r); const [u, v] = at(b, r); return `M${x} ${y} A${r} ${r} 0 ${(270 * (b - a)) / 1000 > 180 ? 1 : 0} 1 ${u} ${v}`; };
  const [nx, ny] = at(grams, 74);
  let from = grams;
  const hops = goal && reveal >= 2 ? hopsUp(grams, goal).map((h) => { const hop = [from, from + h] as const; from += h; return hop; }) : [];
  return (
    <div className={`scene dial ${bw ? 'bw' : ''}`} data-testid="dial">
      <svg viewBox="-16 2 272 216" role="img" aria-label={t('dial.label', { bag: msg(`bagOf.${item}`) })}>
        <text x="120" y="33" className="dial-item">{BAGS[item]}</text>
        <path d="M64 38 H176 L166 48 H74 Z" fill={bw ? '#fff' : '#d8e2e6'} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M59.6 214 A94 94 0 1 1 180.4 214 Z" fill={bw ? '#fff' : '#fffdf5'} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        {!goal && reveal >= 1 && <path d={arc(lo, lo + named, 84)} fill="none" stroke={bw ? '#999' : '#ffc46b'} strokeWidth="14" />}
        <line x1="120" y1="142" x2={nx} y2={ny} stroke={HOT} strokeWidth="4" strokeLinecap="round" />
        <circle cx="120" cy="142" r="8" fill={INK} />
        {Array.from({ length: 21 }, (_, i) => i * 50).map((g) => {
          const big = g % named === 0;
          const [x1, y1] = at(g, big ? 76 : 82);
          const [x2, y2] = at(g, 91);
          const [tx, ty] = at(g, 60);
          return <g key={g}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={big ? 2.4 : 1.3} />{big && <text x={tx} y={ty + 4} className={`dial-num ${reveal >= 1 && !goal && (g === lo || g === lo + named) ? 'here' : ''} ${g === goal ? 'here' : ''}`}>{g}</text>}</g>;
        })}
        {hops.map(([a, b], i) => <g key={a}><path d={arc(a, b, 87)} fill="none" stroke={i ? '#2b7f9f' : HOT} strokeWidth="7" />{solved && <text x={at((a + b) / 2, 113)[0]} y={at((a + b) / 2, 113)[1] + 4} className="dial-hop" style={{ fill: i ? '#2b6f8e' : '#a8341b' }}>+{b - a}</text>}</g>)}
        <text x="120" y="207" className="dial-unit">{solved ? t(amount('g', grams)) : t('unit.g')}</text>
      </svg>
    </div>
  );
}

const pieceName = (v: number) => measureOf('kg', v);

/** The balance: put weights on, take them off, until both sides are level. */
export function BalanceScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'balance') return null;
  const { item, grams, tray } = q.scene;
  const solved = reveal >= SOLUTION;
  const still = solved || !interactive;
  const put = still ? fewest(grams, tray) : arr<number>(work.put);
  const sum = sumOf(put);
  const sorted = [...put].sort((a, b) => b - a);
  const tilt = sum === grams ? 'level' : sum < grams ? 'left' : 'right';
  const off = (v: number) => { const i = put.lastIndexOf(v); setWork({ ...work, put: put.filter((_, k) => k !== i) }); };
  return (
    <div className={`scene balance tilt-${tilt} ${bw ? 'bw' : ''}`} data-testid="balance" data-tilt={tilt}>
      <div className="beam">
        <div className="bal-pan"><span className="bal-bag" role="img" aria-label={t(`bagOf.${item}`)}>{BAGS[item]}</span></div>
        <div className="bal-pan">
          <ul>
            {sorted.map((v, i) => (
              <li key={i}>
                {still ? <span className="iron">{t(pieceName(v))}</span> : <button type="button" className="iron" onClick={() => off(v)} aria-label={t('balance.off', { m: pieceName(v) })}>{t(pieceName(v))}</button>}
                {(solved || (reveal >= 2 && i < sorted.length - 1)) && <small>{sumOf(sorted.slice(0, i + 1))}</small>}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <span className="post" aria-hidden />
      {!still && (
        <>
          <p className={`scene-note bal-say ${tilt}`} role="status">{t(!put.length ? 'balance.start' : `balance.${tilt}`)}</p>
          <div className="iron-tray" role="group" aria-label={t('balance.tray')}>
            {tray.map((v) => <button key={v} type="button" className={`iron ${reveal >= 1 && v === tray.find((x) => sum + x <= grams) ? 'here' : ''}`} onClick={() => setWork({ ...work, put: [...put, v] })} disabled={tilt === 'level' || put.length >= 12} aria-label={t('balance.on', { m: pieceName(v) })} data-pitch={tray.indexOf(v)} data-testid={`iron-${v}`}>{t(pieceName(v))}</button>)}
          </div>
        </>
      )}
    </div>
  );
}

// ---------- capacity ----------
/** The measuring jug: pour cups into it, read how much is missing, or fill it with equal cups. */
export function JugScene({ q, work, setWork, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'jug') return null;
  const { mode, size, level, goal, cups } = q.scene;
  const solved = reveal >= SOLUTION;
  const put = solved && mode !== 'space' ? fewest(goal - level, cups) : arr<number>(work.put);
  const water = level + sumOf(put);
  const Y = (ml: number) => 206 - (ml / size) * 172;
  const tick = size <= 1000 ? 50 : 100;
  const label = size <= 1000 ? 100 : size > 2000 ? 1000 : 500;
  const set = (next: number[]) => { setWork({ ...work, put: next }); if (mode === 'pour') setResponse({ kind: 'number', value: next.length ? sumOf(next) : null }); };
  let from = level;
  const hops = mode === 'space' && reveal >= 2 ? hopsUp(level, goal).map((h) => { const hop = [from, from + h] as const; from += h; return hop; }) : [];
  const over = water > goal;
  const say = !put.length ? (mode === 'pour' ? 'jug.start' : 'jug.oneCup') : over ? 'jug.over' : water === goal ? (mode === 'pour' ? 'jug.there' : 'jug.full') : 'jug.more';
  return (
    <div className={`scene jug mode-${mode} ${bw ? 'bw' : ''}`} data-testid="jug" data-water={water}>
      <div className="jug-row">
        <svg viewBox="0 0 220 222" role="img" aria-label={t('jug.label', { m: measureOf('L', size) })}>
          <path d="M160 70 Q204 74 200 118 Q196 160 160 158" fill="none" stroke={bw ? '#999' : '#9db4bd'} strokeWidth="9" strokeLinecap="round" />
          <path d="M52 22 L40 14 H160 V204 Q160 214 150 214 H62 Q52 214 52 204 Z" fill={bw ? '#fff' : '#f4fbfe'} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          {water > 0 && <rect className="water" x="54" y={Y(Math.min(water, size))} width="104" height={212 - Y(Math.min(water, size))} rx="6" fill={bw ? '#d9d9d9' : WATER} />}
          {Array.from({ length: Math.floor(size / tick) }, (_, i) => (i + 1) * tick).map((ml) => (
            <g key={ml}>
              <line x1="54" x2={ml % label === 0 ? 80 : 68} y1={Y(ml)} y2={Y(ml)} stroke={INK} strokeWidth={ml % label === 0 ? 2 : 1.1} />
              {ml % label === 0 && <text x="86" y={Y(ml) + 4} className={`jug-num ${mode === 'space' && reveal >= 1 && Math.abs(ml - level) < 100 ? 'here' : ''}`}>{ml}</text>}
            </g>
          ))}
          {mode === 'pour' && <g><line x1="46" x2="166" y1={Y(goal)} y2={Y(goal)} stroke={HOT} strokeWidth="3" strokeDasharray="7 4" /><path d={`M46 ${Y(goal)} l-14 -8 v16 Z`} fill={HOT} /></g>}
          {hops.map(([a, b], i) => <g key={a}><line x1="122" x2="122" y1={Y(a) - 1} y2={Y(b) + 1} stroke={i ? '#2b7f9f' : HOT} strokeWidth="7" />{solved && <text x="127" y={(Y(a) + Y(b)) / 2 + 4} className="jug-hop" style={{ fill: i ? '#2b6f8e' : '#a8341b' }}>+{b - a}</text>}</g>)}
          <text x="156" y="28" className="jug-unit">{t('unit.mL')}</text>
        </svg>
        {mode === 'cups' && (put.length > 0) && <strong className="cup-count" aria-live="polite">{solved || reveal >= 2 ? `${put.length} × ${cups[0]} = ${water}` : put.length <= 10 ? '🥤'.repeat(put.length) : ''}</strong>}
      </div>
      {interactive && !solved && mode !== 'space' && (
        <>
          <p className="scene-note" role="status">{t(say)}{mode === 'pour' && reveal >= 1 && put.length > 0 && ` ${t('jug.sofar', { m: amount('mL', sumOf(put)) })}`}</p>
          <div className="cup-tray" role="group" aria-label={t('jug.cups')}>
            {cups.map((c) => <button key={c} type="button" className="cup" onClick={() => set([...put, c])} disabled={water + c > size || water >= goal} aria-label={t('jug.pour', { m: amount('mL', c) })} data-pitch={cups.indexOf(c)} data-testid={`cup-${c}`}><i style={{ height: 14 + (c / 500) * 22 }} aria-hidden />{t(amount('mL', c))}</button>)}
            <button type="button" className="btn small secondary" onClick={() => set(put.slice(0, -1))} disabled={!put.length} data-testid="cup-back">{t('ui.undo')}</button>
          </div>
        </>
      )}
    </div>
  );
}

// ---------- things everybody knows ----------
const ThingIcon = ({ id, size }: { id: ThingId; size: number }) => (THINGS[id].sprite ? <Sprite id={THINGS[id].sprite!} size={size} decorative /> : <span style={{ fontSize: size * 0.82 }} aria-hidden>{THINGS[id].icon}</span>);

export function ThingsScene({ q, response, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'things') return null;
  const { items } = q.scene;
  const one = items.length === 1;
  const order = q.answer.kind === 'order' ? (reveal >= SOLUTION ? q.answer.value : response?.kind === 'order' ? response.value : []) : [];
  return (
    <div className={`scene things ${one ? 'one' : ''} ${bw ? 'bw' : ''}`} data-testid="things">
      <ul>
        {items.map((id) => {
          const place = order.indexOf(id) + 1;
          return <li key={id} className={place ? 'on' : ''}><span className="thing-pic"><ThingIcon id={id} size={one ? 110 : 46} /></span><span>{t(`thing.${id}`)}</span>{place > 0 && <b className="badge num">{place}</b>}</li>;
        })}
      </ul>
    </div>
  );
}

// ---------- changing units ----------
/** One big unit is a closed box; opened, it shows what is inside. */
export function UnitsScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'units') return null;
  const { mode, unit, big, small } = q.scene;
  const solved = reveal >= SOLUTION;
  const open = mode === 'open';
  const s = SMALL_OF[unit];
  const total = inSmall(unit, [big, small]);
  const n = solved ? big : Math.min(big, num(work.n));
  const boxes = open ? big : n;
  const rest = total - n * PER[unit];
  return (
    <div className={`scene unit-boxes ${mode} ${bw ? 'bw' : ''}`} data-testid="units" data-n={n}>
      {!open && <p className="unit-pile">{t(amount(s, total))}</p>}
      <ul>
        {Array.from({ length: boxes }, (_, i) => <li key={i} className={open && i < n ? 'open' : 'shut'}><strong>{t(open && i < n ? amount(s, PER[unit]) : amount(unit, 1))}</strong></li>)}
        {open && small > 0 && <li className="loose"><strong>{t(amount(s, small))}</strong></li>}
        {!open && n > 0 && <li className="loose"><strong>{t(solved || reveal >= 2 ? amount(s, rest) : 'units.rest')}</strong></li>}
      </ul>
      {open && (solved || reveal >= 2) && <p className="unit-sum">{small ? `${big * PER[unit]} + ${small}` : `${big} × ${PER[unit]}`}{solved ? ` = ${total}` : ''}</p>}
      {interactive && !solved && (
        <div className="scene-tools center">
          <button type="button" className="btn small" onClick={() => setWork({ ...work, n: n + 1 })} disabled={n >= big} data-testid="unit-step">{t(open ? 'units.open' : 'units.tie', { one: amount(unit, 1), many: amount(s, PER[unit]) })}</button>
          <button type="button" className="btn small secondary" onClick={() => setWork({ ...work, n: n - 1 })} disabled={n <= 0}>{t('ui.undo')}</button>
        </div>
      )}
      {interactive && !solved && !open && n >= big && <p className="scene-note" role="status">{t('units.noMore', { many: amount(s, PER[unit]) })}</p>}
    </div>
  );
}

/** Measures on cards. Help writes them all in the small unit; the solution draws them to scale. */
export function MeasuresScene({ q, response, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'measures') return null;
  const { unit, items } = q.scene;
  const solved = reveal >= SOLUTION;
  const pick = q.answer.kind === 'choice';
  const right = q.answer.kind === 'choice' ? q.answer.value : null;
  const picked = solved ? right : response?.kind === 'choice' ? response.value : null;
  const order = q.answer.kind === 'order' ? (solved ? q.answer.value : response?.kind === 'order' ? response.value : []) : [];
  const most = Math.max(...items.map((i) => inSmall(unit, i.m)));
  const btn = (id: string, face: React.ReactNode, cls = '') => <button type="button" className={`measure-card ${cls} ${picked === id ? 'on' : ''}`} onClick={() => setResponse({ kind: 'choice', value: id })} disabled={!interactive} aria-pressed={picked === id} data-testid={`pick-${id}`}>{face}</button>;
  return (
    <div className={`scene measures ${bw ? 'bw' : ''}`} data-testid="measures">
      <ul>
        {items.map((i, k) => {
          const v = inSmall(unit, i.m);
          const place = order.indexOf(i.id) + 1;
          const face = (
            <>
              <strong>{t(i.as === 'small' ? amount(SMALL_OF[unit], v) : measure(unit, i.m))}</strong>
              {i.as === 'split' && (solved || (reveal >= 2 && (pick || k < 2))) && <small>= {t(amount(SMALL_OF[unit], v))}</small>}
              {solved && <i className="to-scale" style={{ width: `${(v / most) * 100}%` }} aria-hidden />}
              {place > 0 && <b className="badge num">{place}</b>}
            </>
          );
          return <li key={i.id}>{pick ? btn(i.id, face) : <div className={`measure-card ${place ? 'on' : ''}`}>{face}</div>}</li>;
        })}
      </ul>
      {pick && <p className="same-card">{btn('same', <strong>{t('a08.theSame')}</strong>, 'same')}</p>}
    </div>
  );
}

/** Equal packs: tap each one as it is counted. */
export function PacksScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'packs') return null;
  const { unit, each, n } = q.scene;
  const solved = reveal >= SOLUTION;
  const s = SMALL_OF[unit];
  const counted = solved ? n : num(work.n);
  return (
    <div className={`scene packs u-${unit} ${bw ? 'bw' : ''}`} data-testid="packs" data-n={counted}>
      <ul>
        {Array.from({ length: n }, (_, i) => (
          <li key={i} className={i < counted ? 'on' : ''}>
            <button type="button" className="pack" onClick={() => setWork({ ...work, n: i < counted ? i : i + 1 })} disabled={!interactive} aria-label={t('packs.tap', { m: amount(s, each) })}><strong>{t(amount(s, each))}</strong></button>
            <small>{solved || (reveal >= 1 && i < n - 1) ? (i + 1) * each : ''}</small>
          </li>
        ))}
      </ul>
      {solved && <p className="unit-sum">{t(amount(s, each * n))} = {t(measureOf(unit, each * n))}</p>}
    </div>
  );
}

// ---------- sums in two units ----------
interface Digit { text: string; old?: string }
const cells = (n: number | null, width: number, blankZero = false): Digit[] => (n === null || (blankZero && n === 0) ? '' : String(n)).padStart(width, ' ').split('').map((text) => ({ text: text.trim() }));
/** The digits of the small unit are all written, so 45 g stands as 045 under 640 g. */
const full = (n: number, width: number): Digit[] => String(n).padStart(width, '0').split('').map((text) => ({ text }));
/** What is carried over each digit when two numbers are added (index 0 = the first digit). */
function carryRow(a: number, b: number, width: number): string[] {
  const out = Array<string>(width).fill('');
  let c = 0;
  for (let i = width - 1, k = 1; i > 0; i--, k *= 10) {
    c = Math.floor(((Math.floor(a / k) % 10) + (Math.floor(b / k) % 10) + c) / 10);
    if (c) out[i - 1] = '1';
  }
  return out;
}
/** The top number with its opened digits: 640 − 270 shows 5 and 14 above the 6 and the 4. */
function opened(a: number, b: number, width: number): Digit[] {
  const top = String(a).padStart(width, '0').split('').map(Number);
  const low = String(b).padStart(width, '0').split('').map(Number);
  const now = [...top];
  for (let i = width - 1; i > 0; i--) if (now[i] < low[i]) {
    let j = i - 1;
    while (j >= 0 && now[j] === 0) { now[j] = 9; j--; }
    if (j < 0) break;
    now[j] -= 1;
    now[i] += 10;
  }
  return now.map((v, i) => (v === top[i] ? { text: String(v) } : { text: String(v), old: String(top[i]) }));
}

/** The written sum: big unit and small unit each in their own block. */
function Written({ unit, op, a, b, result, help, open }: { unit: BigUnit; op: '+' | '−'; a: Measure; b: Measure; result: [number | null, number | null]; help: boolean; open: boolean }) {
  const t = useT();
  const sw = String(PER[unit]).length - 1;
  const width = open ? sw + 1 : sw;
  const bw = Math.max(2, ...[a[0], b[0], op === '+' ? a[0] + b[0] + 1 : 0].map((n) => String(n).length));
  const top = open ? a[1] + PER[unit] : a[1];
  const trade = op === '+' && a[1] + b[1] >= PER[unit];
  const smallCarry = op === '+' && help ? carryRow(a[1], b[1], sw) : Array<string>(width).fill('');
  const bigCarry = op === '+' && help ? carryRow(a[0], b[0], bw) : Array<string>(bw).fill('');
  if (trade && help) bigCarry[bw - 1] = '1';
  const row = (list: Digit[], key: string) => list.map((d, i) => <td key={key + i}>{d.old !== undefined && <s>{d.old}</s>}{d.text}</td>);
  const bigTop: Digit[] = open ? cells(a[0] - 1, bw, true).map((d, i) => (i === bw - 1 ? { text: d.text || '0', old: String(a[0]) } : d)) : help && op === '−' ? opened(a[0], b[0], bw).map((d, i, l) => (d.text === '0' && d.old === undefined && l.slice(0, i + 1).every((x) => x.text === '0') && i < bw - 1 ? { text: '' } : d)) : cells(a[0], bw, true);
  const small = (n: number) => (open ? cells(n, width) : full(n, width));
  const res = (n: number | null, w: number) => cells(n, w);
  return (
    <table className="written two-unit" aria-label={t('honey.written')}>
      <thead><tr><th aria-hidden /><th scope="colgroup" colSpan={bw}>{t(`unit.${unit}`)}</th><th className="split" aria-hidden /><th scope="colgroup" colSpan={width}>{t(`unit.${SMALL_OF[unit]}`)}</th></tr></thead>
      <tbody>
        {op === '+' && <tr className="carry"><td />{bigCarry.map((c, i) => <td key={`b${i}`}>{c}</td>)}<td className="split" />{smallCarry.map((c, i) => <td key={`s${i}`}>{c}</td>)}</tr>}
        <tr><td />{row(bigTop, 'b')}<td className="split" />{row(help && op === '−' && !open ? opened(a[1], b[1], width) : small(top), 's')}</tr>
        <tr><td>{op}</td>{row(cells(b[0], bw, true), 'b')}<td className="split" />{row(open ? cells(b[1], width) : full(b[1], width), 's')}</tr>
        <tr className="result"><td />{row(res(result[0], bw), 'b')}<td className="split" />{row(res(result[1], width), 's')}</tr>
      </tbody>
    </table>
  );
}

/** The two loose amounts end to end: what passes the mark is left over once a big unit is tied. */
function OverBar({ unit, a, b, tied, showRest }: { unit: BigUnit; a: number; b: number; tied: boolean; showRest: boolean }) {
  const t = useT();
  const s = SMALL_OF[unit];
  const all = Math.max(a + b, PER[unit]) * 1.02;
  const pct = (n: number) => `${(n / all) * 100}%`;
  const parts: [cls: string, n: number, name: string][] = tied
    ? [['tied', PER[unit], t(amount(unit, 1))], ['rest', a + b - PER[unit], showRest ? t(amount(s, a + b - PER[unit])) : '?']]
    : [['one', a, t(amount(s, a))], ['two', b, t(amount(s, b))]];
  return (
    <div className="over-bar" role="img" aria-label={t('over.label', { a: amount(s, a), b: amount(s, b), one: amount(unit, 1) })}>
      <div className="over-names">{parts.map(([cls, n, name]) => <span key={cls} style={{ width: pct(n), justifyContent: n / all < 0.18 ? 'end' : 'center' }}>{name}</span>)}</div>
      <div className="over-track">
        {parts.map(([cls, n]) => <span key={cls} className={cls} style={{ width: pct(n) }} />)}
        <i className="mark" style={{ left: pct(PER[unit]) }} />
      </div>
      <span className="mark-name" style={{ left: pct(PER[unit]), transform: `translateX(-${pct(PER[unit])})` }}>{t(amount(unit, 1))}</span>
    </div>
  );
}

export function TwoUnitsScene({ q, work, setWork, response, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'twoUnits') return null;
  const { unit, op, a, b, story, trade } = q.scene;
  const solved = reveal >= SOLUTION;
  const s = SMALL_OF[unit];
  const total = op === '+' ? inSmall(unit, a) + inSmall(unit, b) : inSmall(unit, a) - inSmall(unit, b);
  const done = solved || !!work.traded || (!!trade && reveal >= 2);
  const typed = response?.kind === 'fields' ? response.values : {};
  const result: [number | null, number | null] = solved ? split(unit, total) : [typed.big ?? null, typed.small ?? null];
  // a story starts with its two measures; which sign goes between them is for the child to find
  if (story && reveal < 1) {
    return (
      <div className={`scene two-units ${bw ? 'bw' : ''}`} data-testid="two-units">
        <p className="two-cards"><strong>{t(measure(unit, a))}</strong><span className="sign-box ask">?</span><strong>{t(measure(unit, b))}</strong></p>
      </div>
    );
  }
  const bar = !!trade && op === '+';
  return (
    <div className={`scene two-units ${bw ? 'bw' : ''}`} data-testid="two-units" data-traded={done ? 1 : 0}>
      {bar && <OverBar unit={unit} a={a[1]} b={b[1]} tied={done} showRest={solved} />}
      {!(bar && story) && <Written unit={unit} op={op} a={a} b={b} result={result} help={solved || reveal >= 2 || (bar && done)} open={!!trade && op === '−' && done} />}
      {trade && interactive && !solved && (
        <div className="scene-tools center">
          <button type="button" className="btn small" onClick={() => setWork({ ...work, traded: true })} disabled={done} data-testid="trade">{t(op === '+' ? 'units.tie' : 'units.open', { one: amount(unit, 1), many: amount(s, PER[unit]) })}</button>
          <button type="button" className="btn small secondary" onClick={() => setWork({ ...work, traded: false })} disabled={!work.traded || reveal >= 2}>{t('ui.undo')}</button>
        </div>
      )}
    </div>
  );
}
