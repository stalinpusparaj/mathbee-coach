import { arr, num, SOLUTION } from '../sceneTypes';
import type { SkinnedSceneProps } from './skins';
import type { StripKind } from '../../engine/types';
import { PLACES, applyStep, digitsOf } from '../../engine/math';
import { HoneyUnit } from './HoneyScenes';
import { useT } from '../../i18n/useT';

/** Pointy-top hexagon of "radius" 1 around (0, 0). */
const HEX_POINTS = Array.from({ length: 6 }, (_, i) => {
  const a = (Math.PI / 3) * i + Math.PI / 6;
  return `${(Math.cos(a) * 0.95).toFixed(3)},${(Math.sin(a) * 0.95).toFixed(3)}`;
}).join(' ');
const W = Math.sqrt(3);

/** Equal rows: hexagon comb (rows only, never "columns") or a square seed tray that can turn. */
function Rows({ grid, rows, cells, filled, split, totals }: { grid: 'hex' | 'tray'; rows: number; cells: number; filled: number; split?: number; totals?: boolean }) {
  const hex = grid === 'hex';
  const dx = hex ? W : 2;
  const dy = hex ? 1.5 : 2;
  const width = cells * dx + (hex ? dx / 2 : 0) + (totals ? 3 : 0) + 0.4;
  const height = (rows - 1) * dy + 2.2;
  return (
    <svg className={`comb-svg ${grid}`} viewBox={`${-dx / 2 - 0.2} -1.1 ${width} ${height}`} style={{ maxWidth: `${Math.min(width * 1.9, 34)}rem` }} aria-hidden>
      {Array.from({ length: rows }, (_, r) => (
        <g key={r} className={r < filled ? 'row on' : 'row'} transform={`translate(${hex && r % 2 ? dx / 2 : 0} ${r * dy})`}>
          {Array.from({ length: cells }, (_, c) => (
            <g key={c} transform={`translate(${c * dx} 0)`} className={split !== undefined && c >= split ? 'part-b' : 'part-a'}>
              {hex ? <polygon points={HEX_POINTS} /> : <><rect x="-0.92" y="-0.92" width="1.84" height="1.84" rx="0.25" /><circle r="0.42" /></>}
            </g>
          ))}
          {split !== undefined && <line x1={split * dx - dx / 2} x2={split * dx - dx / 2} y1="-0.95" y2="0.95" className="wax-line" />}
          {totals && r < filled && <text x={cells * dx - dx / 2 + (hex && r % 2 ? 0.2 : hex ? dx / 2 + 0.2 : 0.4)} y="0.42" className="row-total">{(r + 1) * cells}</text>}
        </g>
      ))}
    </svg>
  );
}

/** A04: the comb is the product. */
export function CombScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'comb') return null;
  const s = q.scene;
  const solved = reveal >= SOLUTION;
  const live = interactive && !solved;

  if (s.grid === 'area') {
    const parts = s.parts ?? [s.split ?? 0, s.cells - (s.split ?? 0)];
    return (
      <div className={`scene comb area ${bw ? 'bw' : ''}`} data-testid="comb">
        <div className="area-row">
          <span className="area-side">{s.rows}</span>
          {parts.map((n, i) => (
            <div key={i} className={`area-part part-${'abc'[i]}`} style={{ flexGrow: i ? 2 : 3 }}>
              <span className="area-top">{n}</span>
              <span className="area-body">{solved ? s.rows * n : `${s.rows} × ${n}`}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (s.mode === 'build') {
    const rows = solved ? s.rows : num(work.rows, 1);
    const cells = solved ? s.cells : num(work.cells, 1);
    const fits = rows === s.rows && cells === s.cells;
    const step = (key: 'rows' | 'cells', n: number) => (
      <span className="stepper">
        <button type="button" className="round-btn" onClick={() => setWork({ ...work, [key]: n - 1 })} disabled={n <= 1} aria-label={t(`comb.${key}Less`)} data-testid={`${key}-less`}>−</button>
        <output aria-live="polite">{t(`comb.${key}`, { n })}</output>
        <button type="button" className="round-btn" onClick={() => setWork({ ...work, [key]: n + 1 })} disabled={n >= 10} aria-label={t(`comb.${key}More`)} data-testid={`${key}-more`}>+</button>
      </span>
    );
    return (
      <div className={`scene comb ${bw ? 'bw' : ''}`} data-testid="comb" data-fits={fits}>
        <Rows grid="hex" rows={rows} cells={cells} filled={fits ? rows : 0} totals={solved} />
        {live && <div className="scene-tools center">{step('rows', rows)}{step('cells', cells)}</div>}
        {live && fits && <p className="scene-note" role="status">{t('comb.fits')}</p>}
      </div>
    );
  }

  if (s.mode === 'find-rows') {
    const rows = solved ? s.rows : num(work.rows, 1);
    return (
      <div className={`scene comb ${bw ? 'bw' : ''}`} data-testid="comb">
        <Rows grid="tray" rows={rows} cells={s.cells} filled={rows} totals={reveal >= 1} />
        {live && (
          <div className="scene-tools center">
            <button type="button" className="btn small" onClick={() => setWork({ ...work, rows: rows + 1 })} disabled={rows >= 10} data-testid="add-row">{t('comb.addRow')}</button>
            <button type="button" className="btn small secondary" onClick={() => setWork({ ...work, rows: rows - 1 })} disabled={rows <= 1}>{t('ui.undo')}</button>
          </div>
        )}
      </div>
    );
  }

  if (s.grid === 'tray') {
    const turned = !!work.turned || solved;
    return (
      <div className={`scene comb ${bw ? 'bw' : ''}`} data-testid="comb">
        <Rows grid="tray" rows={turned ? s.cells : s.rows} cells={turned ? s.rows : s.cells} filled={10} />
        {live && <div className="scene-tools center"><button type="button" className="btn small" onClick={() => setWork({ ...work, turned: !turned })} data-testid="turn">↻ {t('comb.turn')}</button></div>}
      </div>
    );
  }

  const filled = interactive || solved ? (solved ? s.rows : num(work.filled)) : s.rows;
  // running totals are part of the teaching stage; later they come with a hint
  const totals = q.stage === 'explore' ? interactive || solved : reveal >= 2;
  return (
    <div className={`scene comb ${bw ? 'bw' : ''}`} data-testid="comb">
      <Rows grid="hex" rows={s.rows} cells={s.cells} filled={filled} split={s.split} totals={totals} />
      {live && (
        <div className="scene-tools center">
          <button type="button" className="btn small" onClick={() => setWork({ ...work, filled: filled + 1 })} disabled={filled >= s.rows} data-testid="fill-row">{t('comb.fillRow')}</button>
          <button type="button" className="btn small secondary" onClick={() => setWork({ ...work, filled: filled - 1 })} disabled={filled <= 0}>{t('ui.undo')}</button>
        </div>
      )}
    </div>
  );
}

/** A01 compare: two stores on a balance. Hints open the stores; the beam tips only in the solution. */
export function ScalesScene({ q, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'scales') return null;
  const { a, b } = q.scene;
  const solved = reveal >= SOLUTION;
  const x = digitsOf(a);
  const y = digitsOf(b);
  const differs = PLACES.find((p) => x[p] !== y[p]);
  const used = PLACES.filter((p) => x[p] || y[p]);
  const tilt = solved && a !== b ? (a > b ? 'left' : 'right') : 'level';
  const pan = (n: number, d: typeof x, side: string) => (
    <div className={`pan ${side}`}>
      <strong className="pan-number">{n}</strong>
      {reveal >= 1 && (
        <ul className="pan-store">
          {used.map((p) => (
            <li key={p} className={p === differs ? 'differs' : ''}><HoneyUnit place={p} /> <span>× {d[p]}</span></li>
          ))}
        </ul>
      )}
    </div>
  );
  return (
    <div className={`scene scales tilt-${tilt} ${bw ? 'bw' : ''}`} role="img" aria-label={t('scales.label', { a, b })} data-testid="scales">
      <div className="beam">{pan(a, x, 'left')}<span className="sign">{solved ? (a > b ? '>' : a < b ? '<' : '=') : '?'}</span>{pan(b, y, 'right')}</div>
      <span className="post" aria-hidden />
    </div>
  );
}

/** A number line. Ordering: each chosen card lands at its true place. Gap: hops through the next ten. */
export function LineScene({ q, response, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'line') return null;
  const { min, max, values } = q.scene;
  const solved = reveal >= SOLUTION;
  const X = (v: number) => 16 + ((v - min) / (max - min)) * 288;
  const ordering = q.answer.kind === 'order';
  const range = max - min;
  const every = range <= 60 ? 5 : range <= 100 ? 10 : 100;
  const named = range <= 60 ? 10 : range <= 100 ? 20 : 200;
  const ticks = Array.from({ length: Math.floor(range / every) + 1 }, (_, i) => min + i * every);
  const picked = ordering ? (solved && q.answer.kind === 'order' ? q.answer.value : response?.kind === 'order' ? response.value : []).map((id) => Number(id.slice(1))) : [];
  const [from, to] = values;
  const ten = Math.ceil(from / 10) * 10;
  const lastTen = Math.floor(to / 10) * 10;
  // hop to the next ten, then across the tens, then the ones that are left
  const stops = [...new Set([from, ten, lastTen, to])].filter((v) => v >= from && v <= to).sort((p, r) => p - r);
  // a very short first or last hop would run through the number above its stop, so that number steps aside
  const tight = [X(stops[1] ?? to) - X(from) < 44, X(to) - X(stops[stops.length - 2] ?? from) < 44];
  const hops = stops.slice(1).map((v, i) => [stops[i], v] as const).slice(0, solved ? 9 : reveal);
  return (
    <div className={`scene line ${bw ? 'bw' : ''}`} data-testid="line">
      <svg viewBox="0 0 320 112" role="img" aria-label={ordering ? t('line.label', { min, max }) : t('line.gap', { a: from, b: to })}>
        <line x1="10" x2="310" y1="84" y2="84" className="axis" />
        {ticks.map((v) => (
          <g key={v}><line x1={X(v)} x2={X(v)} y1="79" y2="89" className="axis" />{v % named === 0 && <text x={X(v)} y="104" className="tick">{v}</text>}</g>
        ))}
        {ordering ? picked.map((v, i) => (
          <g key={v}>
            <line x1={X(v)} x2={X(v)} y1={18 + (i % 3) * 20} y2="84" className="stem" />
            <rect x={Math.min(286, Math.max(2, X(v) - 16))} y={6 + (i % 3) * 20} width="32" height="17" rx="5" className="card-box" />
            <text x={Math.min(302, Math.max(18, X(v)))} y={19 + (i % 3) * 20} className="card-text">{v}</text>
          </g>
        )) : (
          <>
            {[from, to].map((v, i) => (
              <g key={v}><circle cx={X(v)} cy="84" r="6" className="stop" /><text x={Math.min(306, Math.max(14, X(v) + (tight[i] ? (i ? 14 : -14) : 0)))} y="70" className="card-text">{v}</text></g>
            ))}
            {hops.map(([p, r]) => (
              <g key={p}><path d={`M${X(p)} 80 Q${(X(p) + X(r)) / 2} ${50 - Math.min(24, (X(r) - X(p)) / 5)} ${X(r)} 80`} className="hop" /><text x={(X(p) + X(r)) / 2} y={44 - Math.min(16, (X(r) - X(p)) / 8)} className="hop-text">+{r - p}</text></g>
            ))}
          </>
        )}
      </svg>
      {ordering && <p className="line-cards" aria-hidden>{values.length - picked.length > 0 ? t('line.left', { n: values.length - picked.length }) : ''}</p>}
    </div>
  );
}

// ---------- leaf strips for word problems ----------
function Strip({ kind, a, b, unknown, answer, small }: { kind: StripKind; a: string; b: string; unknown?: 'whole' | 'part' | 'difference' | 'smaller'; answer?: string; small?: boolean }) {
  const q = answer ?? '?';
  const seg = (label: string, cls: string, grow: number) => <span className={`seg ${cls} ${label === q && !small ? 'ask' : ''}`} style={{ flexGrow: grow }}>{small ? '' : label}</span>;
  if (kind === 'groups') {
    const n = small ? 4 : Number(b);
    return (
      <span className="strip groups">
        <span className="bar">{Array.from({ length: n }, (_, i) => <span key={i} className="seg p1" style={{ flexGrow: 1 }}>{small ? '' : a}</span>)}</span>
        <span className="brace">{small ? '' : q}</span>
      </span>
    );
  }
  if (kind === 'compare') {
    const whole = unknown === 'whole';
    const given = whole || unknown === 'smaller'; // the story gives the difference
    return (
      <span className="strip compare">
        <span className="bar">{seg(whole ? q : a, 'p1', 1)}</span>
        <span className="bar">{seg(whole ? a : given ? q : b, 'p2', 3)}<span className="seg diff" style={{ flexGrow: 2 }}>{small ? '' : given ? `+ ${b}` : q}</span></span>
      </span>
    );
  }
  // join and take share the part–part–whole picture; "take" shows the part that goes away
  const wholeUnknown = unknown === 'whole';
  return (
    <span className={`strip ${kind}`}>
      <span className="brace">{small ? '' : wholeUnknown ? q : a}</span>
      <span className="bar">{seg(wholeUnknown ? a : b, kind === 'take' ? 'p1 leaving' : 'p1', 3)}{seg(wholeUnknown ? b : q, 'p2', 2)}</span>
    </span>
  );
}

/** Word problems: choose the picture that fits the story, then it fills with the numbers. */
export function StripsScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'strips') return null;
  const s = q.scene;
  const solved = reveal >= SOLUTION;
  const picked = typeof work.picked === 'string' ? (work.picked as StripKind) : null;
  const shown = !interactive || solved || reveal >= 2 || picked === s.fit;
  return (
    <div className={`scene strips ${bw ? 'bw' : ''}`} data-testid="strips">
      {shown ? (
        <Strip kind={s.fit} a={String(s.a)} b={String(s.b)} unknown={s.unknown} answer={solved && q.answer.kind === 'number' ? String(q.answer.value) : undefined} />
      ) : (
        <>
          <p className="scene-note">{t('strips.which')}</p>
          <div className="strip-options" role="group" aria-label={t('strips.which')}>
            {s.options.map((k) => (
              <button key={k} type="button" className={`strip-option ${picked === k ? 'tried' : ''}`} onClick={() => setWork({ ...work, picked: k })} data-testid={`strip-${k}`}>
                <Strip kind={k} a="" b="" small />
                <span>{t(`strips.${k}`)}</span>
              </button>
            ))}
          </div>
          {picked && <p className="scene-note" role="status">{t('strips.again')}</p>}
        </>
      )}
    </div>
  );
}

// ---------- mini-games ----------

/** A row of number stones: tap the one the question asks for. */
export function RunScene({ q, response, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'run' || q.answer.kind !== 'choice') return null;
  const solved = reveal >= SOLUTION;
  const picked = solved ? q.answer.value : response?.kind === 'choice' ? response.value : null;
  const { values, ask } = q.scene;
  return (
    <div className={`scene run ask-${ask} ${bw ? 'bw' : ''}`} data-testid="run">
      {ask === 'ordinal' && <p className="run-ends" aria-hidden><span>← {t('run.left')}</span><span>{t('run.right')} →</span></p>}
      <ol className="stones">
        {values.map((v, i) => (
          <li key={v} className={`stone pick ${picked === `n${v}` ? 'on' : ''}`}>
            <button type="button" onClick={() => setResponse({ kind: 'choice', value: `n${v}` })} disabled={!interactive} aria-pressed={picked === `n${v}`} data-pitch={i} data-testid={`stone-${v}`}>{v}</button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Pollen Pairs: tap two flowers; Buzzy carries their pollen together. Tapping a chosen flower lets it go. */
export function PollenScene({ q, work, setWork, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'pollen' || q.answer.kind !== 'fields') return null;
  const { flowers, goal, op } = q.scene;
  const solved = reveal >= SOLUTION;
  const chosen = solved ? q.answer.fields.map((f) => f.value) : arr<number>(work.chosen);
  const tap = (v: number) => {
    const next = chosen.includes(v) ? chosen.filter((x) => x !== v) : [...chosen.slice(-1), v];
    setWork({ ...work, chosen: next });
    const [a, b] = [...next].sort((x, y) => x - y);
    setResponse({ kind: 'fields', values: { lo: a ?? null, hi: b ?? null } });
  };
  return (
    <div className={`scene pollen ${bw ? 'bw' : ''}`} data-testid="pollen">
      <p className="pollen-goal" aria-live="polite"><span>{chosen[0] ?? '?'}</span> {op} <span>{chosen[1] ?? '?'}</span> = <strong>{goal}</strong></p>
      <div className="flowers" role="group" aria-label={t('pollen.flowers')}>
        {flowers.map((v, i) => (
          <button key={v} type="button" className={`flower f${i % 3} ${chosen.includes(v) ? 'on' : ''}`} onClick={() => tap(v)} disabled={!interactive} aria-pressed={chosen.includes(v)} data-pitch={i} data-testid={`flower-${v}`}>
            <svg viewBox="-12 -12 24 24" aria-hidden>{Array.from({ length: 6 }, (_, k) => <ellipse key={k} cx="0" cy="-7" rx="4.4" ry="5" transform={`rotate(${k * 60})`} />)}<circle r="6.6" /></svg>
            <span>{v}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const HOPS = [100, 10, 1];
/** Frog Hops: travel along the line; the hops stay drawn, and their sum is the distance. */
export function HopsScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'hops') return null;
  const { from, to } = q.scene;
  const solved = reveal >= SOLUTION;
  const best: number[] = [];
  for (let left = to - from; left > 0;) { const h = HOPS.find((x) => x <= left)!; best.push(h); left -= h; }
  const hops = solved ? best : arr<number>(work.hops);
  const at = from + hops.reduce((s, h) => s + h, 0);
  const X = (v: number) => 14 + ((v - from) / (to - from)) * 292;
  let x = from;
  return (
    <div className={`scene line hops ${bw ? 'bw' : ''}`} data-testid="hops" data-at={at}>
      <svg viewBox="0 0 320 96" role="img" aria-label={t('line.gap', { a: from, b: to })}>
        <line x1="8" x2="312" y1="70" y2="70" className="axis" />
        {[from, to].map((v) => <g key={v}><circle cx={X(v)} cy="70" r="6" className="stop" /><text x={X(v)} y="90" className="card-text">{v}</text></g>)}
        {hops.map((h, i) => { const a = X(x); x += h; const b = X(x); return <path key={i} d={`M${a} 66 Q${(a + b) / 2} ${60 - Math.min(44, 10 + (b - a) / 2)} ${b} 66`} className={`hop h${h}`} />; })}
        <text x={X(at)} y="60" className="frog" aria-hidden>🐸</text>
      </svg>
      <p className="hop-now" aria-live="polite">{t('hops.at', { n: at })}</p>
      {interactive && !solved && (
        <div className="scene-tools center">
          {HOPS.map((h) => <button key={h} type="button" className="btn small" onClick={() => setWork({ ...work, hops: [...hops, h] })} disabled={at + h > to} data-testid={`hop-${h}`}>+{h}</button>)}
          <button type="button" className="btn small secondary" onClick={() => setWork({ ...work, hops: hops.slice(0, -1) })} disabled={!hops.length}>{t('ui.undo')}</button>
        </div>
      )}
      {(at === to || reveal >= 2) && <p className="hop-list">{HOPS.filter((h) => hops.includes(h)).map((h) => `${hops.filter((x2) => x2 === h).length} × ${h}`).join('  +  ')}</p>}
    </div>
  );
}

/** A chain of changes: what is known is shown, the results in between come with help. */
export function StepsScene({ q, reveal, bw }: SkinnedSceneProps) {
  if (q.scene.type !== 'steps') return null;
  const { start, steps, story } = q.scene;
  const solved = reveal >= SOLUTION;
  let v = start;
  return (
    <div className={`scene steps ${bw ? 'bw' : ''}`} data-testid="steps">
      <span className="step-box">{start}</span>
      {steps.map((s, i) => {
        v = applyStep(v, s.op, s.n);
        const last = i === steps.length - 1;
        return (
          <span key={i} className="step-pair">
            <span className="step-arrow">{story && reveal < 1 ? '?' : `${s.op} ${s.n}`}</span>
            <span className={`step-box ${solved || (!last && reveal >= 2) ? '' : 'ask'}`}>{solved || (!last && reveal >= 2) ? v : '?'}</span>
          </span>
        );
      })}
    </div>
  );
}
