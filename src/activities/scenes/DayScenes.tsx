import { num, SOLUTION } from '../sceneTypes';
import type { SkinnedSceneProps } from './skins';
import { FACT_VALUE } from '../../engine/math';
import { useT } from '../../i18n/useT';

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const LONG = [1, 3, 5, 7, 8, 10, 12];

/**
 * The twelve months in order. What is shown depends on the question: finding a neighbour hides the other
 * names until a hint, counting to the 9th leaves the counting to the child, and month lengths get the
 * knuckle trick (raised = 31 days) as a hint.
 */
export function YearScene({ q, response, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'year') return null;
  const { ask, marks, target, tap } = q.scene;
  const solved = reveal >= SOLUTION;
  const picked = solved && target ? `m${target}` : response?.kind === 'choice' ? response.value : null;
  const [from, to] = marks;
  const named = (m: number) => solved || ask !== 'order' || marks.includes(m) || (reveal >= 1 && m !== target);
  const numbered = solved || (ask === 'nth' && reveal >= 1);
  const inside = (m: number) => ask === 'between' && m > from && m < to && (solved || reveal >= 2);
  const knuckles = ask === 'length' && (solved || reveal >= 1);
  return (
    <div className={`scene year ask-${ask} ${knuckles ? 'knuckles' : ''} ${bw ? 'bw' : ''}`} data-testid="year">
      <ol className="months">
        {MONTHS.map((m) => {
          const cls = `month ${marks.includes(m) ? 'mark' : ''} ${picked === `m${m}` ? 'on' : ''} ${inside(m) ? 'inside' : ''} ${knuckles && LONG.includes(m) ? 'up' : ''} ${named(m) ? '' : 'hidden-name'}`;
          const body = <>{numbered && <small>{m}</small>}<span>{named(m) ? t(`month.${m}`) : m === target ? '?' : '·'}</span></>;
          return (
            <li key={m}>
              {tap && interactive ? <button type="button" className={cls} onClick={() => setResponse({ kind: 'choice', value: `m${m}` })} aria-pressed={picked === `m${m}`} data-pitch={m} data-testid={`month-${m}`}>{body}</button> : <span className={cls}>{body}</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Owl's board: the line that is asked for is covered until it helps. */
export function BoardScene({ q, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'board') return null;
  const { facts, ask, n } = q.scene;
  const open = reveal >= (n > 1 ? 1 : 2);
  return (
    <div className={`scene board ${bw ? 'bw' : ''}`} data-testid="board">
      <ul>{facts.map((f) => <li key={f} className={f === ask ? 'here' : ''}>{t(`board.${f}`, { n: f !== ask || open ? FACT_VALUE[f] : '?' })}</li>)}</ul>
    </div>
  );
}

/** Seven cells are one week. Open: weeks are unfolded into days. Bundle: loose days are tied into weeks. */
export function WeeksScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'weeks') return null;
  const { days, mode } = q.scene;
  const solved = reveal >= SOLUTION;
  const weeks = Math.floor(days / 7);
  const bundle = mode === 'bundle';
  const n = solved ? weeks : Math.min(weeks, num(work.n));
  const rows = bundle ? n : weeks;
  const loose = bundle ? days - n * 7 : days % 7;
  const cells = (k: number, from = 0) => Array.from({ length: k }, (_, i) => <span key={from + i} className="day-cell" />);
  return (
    <div className={`scene weeks ${bw ? 'bw' : ''}`} data-testid="weeks" data-n={n}>
      <ol className="week-strips">
        {Array.from({ length: rows }, (_, r) => {
          const open = bundle || r < n;
          return (
            <li key={r} className={open ? 'open' : 'shut'}>
              <span className="strip-days">{open ? cells(7) : <b>{t('weeks.one')}</b>}</span>
              <small>{open && (solved || reveal >= 2 || (!bundle && reveal >= 1)) ? (r + 1) * 7 : ''}</small>
            </li>
          );
        })}
      </ol>
      {loose > 0 && <div className="loose-days" aria-hidden>{cells(loose)}</div>}
      {interactive && !solved && (
        <div className="scene-tools center">
          <button type="button" className="btn small" onClick={() => setWork({ ...work, n: n + 1 })} disabled={n >= weeks} data-testid="week-step">{t(bundle ? 'weeks.tie' : 'weeks.open')}</button>
          <button type="button" className="btn small secondary" onClick={() => setWork({ ...work, n: n - 1 })} disabled={n <= 0}>{t('ui.undo')}</button>
        </div>
      )}
    </div>
  );
}
