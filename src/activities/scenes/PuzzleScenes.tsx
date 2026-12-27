import { SOLUTION } from '../sceneTypes';
import type { SkinnedSceneProps } from './skins';
import { clueMsg } from '../../engine/template';
import { digitsOf, fitsClue, sumOf } from '../../engine/math';
import { useT } from '../../i18n/useT';

/** Small puzzles on paper: an across-and-down square, clue cards, a table, a long column sum, signs, notes. */

const typed = (r: SkinnedSceneProps['response']) => (r?.kind === 'number' && r.value !== null ? String(r.value) : '?');

/** Every row and every column is a sum of its own; the hidden box shows what the child types. */
export function CrossScene({ q, response, reveal, bw }: SkinnedSceneProps) {
  if (q.scene.type !== 'cross') return null;
  const { op, cells, hide } = q.scene;
  const solved = reveal >= SOLUTION;
  const lit = (r: number, c: number) => !solved && ((reveal >= 1 && r === hide[0]) || (reveal >= 2 && c === hide[1]));
  return (
    <div className={`scene cross ${bw ? 'bw' : ''}`} data-testid="cross">
      <div className="cross-grid">
        {cells.map((row, r) => (
          <div key={r} className="cross-line">
            {r > 0 && <div className="cross-ops" aria-hidden>{row.map((_, c) => <span key={c} style={{ gridColumn: c * 2 + 1 }}>{r === 2 ? '=' : op}</span>)}</div>}
            <div className="cross-row">
              {row.map((v, c) => {
                const ask = r === hide[0] && c === hide[1];
                return (
                  <span key={c} className="cross-pair">
                    {c > 0 && <span className="cross-op">{c === 2 ? '=' : op}</span>}
                    <span className={`cross-cell ${ask && !solved ? 'ask' : ''} ${lit(r, c) ? 'lit' : ''}`}>{ask && !solved ? typed(response) : v}</span>
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Clue cards above number stones. A hint sends away the stones that fail the second clue. */
export function CluesScene({ q, response, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'clues' || q.answer.kind !== 'choice') return null;
  const { clues, values } = q.scene;
  const solved = reveal >= SOLUTION;
  const picked = solved ? q.answer.value : response?.kind === 'choice' ? response.value : null;
  const gone = (v: number) => (solved ? !clues.every((c) => fitsClue(v, c)) : reveal >= 2 && !fitsClue(v, clues[1]));
  return (
    <div className={`scene clues ${bw ? 'bw' : ''}`} data-testid="clues">
      <ul className="clue-cards">{clues.map((c, i) => <li key={c.kind} className={!solved && reveal >= 1 && i === 1 ? 'here' : ''}>{t(clueMsg(c))}</li>)}</ul>
      <ol className="stones">
        {values.map((v, i) => (
          <li key={v} className={`stone pick ${picked === `n${v}` ? 'on' : ''} ${gone(v) ? 'gone' : ''}`}>
            <button type="button" onClick={() => setResponse({ kind: 'choice', value: `n${v}` })} disabled={!interactive} aria-pressed={picked === `n${v}`} data-pitch={i} data-testid={`stone-${v}`}>{v}</button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A small table of counts; the row or the column that is asked for lights up with a hint. */
export function TableScene({ q, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'table') return null;
  const { cols, rows, pick } = q.scene;
  const lit = (r: number, c: number) => (reveal >= 1 && (pick.row === r || pick.col === c) ? 'lit' : '');
  return (
    <div className={`scene tally ${bw ? 'bw' : ''}`} data-testid="table">
      <table>
        <thead><tr><td />{cols.map((c, i) => <th key={i} scope="col">{t(c)}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => <tr key={i}><th scope="row">{t(r.label)}</th>{r.values.map((v, c) => <td key={c} className={lit(i, c)}>{v}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

/** Three numbers under each other: hints add up the ones, then show what is carried. */
export function AddendsScene({ q, response, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'addends') return null;
  const { values } = q.scene;
  const solved = reveal >= SOLUTION;
  const total = sumOf(values);
  const ones = sumOf(values.map((v) => v % 10));
  const tens = sumOf(values.map((v) => digitsOf(v).t)) + Math.floor(ones / 10);
  const carry = ['', solved ? Math.floor(tens / 10) || '' : '', solved || reveal >= 1 ? Math.floor(ones / 10) || '' : '', ''];
  const cells = (n: number) => String(n).padStart(4, ' ').split('');
  const result = solved ? total : response?.kind === 'number' ? response.value : null;
  return (
    <div className={`scene addends ${bw ? 'bw' : ''}`} data-testid="addends">
      <div className="ledger">
        <table className="written" aria-label={t('honey.written')}>
          <thead><tr>{['', ...['h', 't', 'o'].map((p) => t(`place1.${p}`))].map((x, i) => <th key={i} scope="col">{x}</th>)}</tr></thead>
          <tbody>
            <tr className="carry">{carry.map((c, i) => <td key={i}>{c}</td>)}</tr>
            {values.map((v, r) => <tr key={r}>{cells(v).map((d, i) => <td key={i}>{i === 0 && r === values.length - 1 ? '+' : d}</td>)}</tr>)}
            <tr className="result">{cells(result ?? 0).map((d, i) => <td key={i}>{result === null ? '' : d}</td>)}</tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** The chosen pair of signs lands in the boxes, so the sentence can be read and checked. */
export function SignsScene({ q, response, reveal, bw }: SkinnedSceneProps) {
  if (q.scene.type !== 'signs' || q.answer.kind !== 'choice') return null;
  const { numbers, total } = q.scene;
  const id = reveal >= SOLUTION ? q.answer.value : response?.kind === 'choice' ? response.value : null;
  const sign = (i: number) => <span className={`sign-box ${id ? '' : 'ask'}`}>{id ? (id[i] === 'p' ? '+' : '−') : '?'}</span>;
  return (
    <div className={`scene signs ${bw ? 'bw' : ''}`} data-testid="signs">
      <p className="signs-row"><span>{numbers[0]}</span>{sign(0)}<span>{numbers[1]}</span>{sign(1)}<span>{numbers[2]}</span><span>=</span><strong>{total}</strong></p>
    </div>
  );
}

/** Paper notes to tap. The second hint works out two of the wrong ones; the solution works out all. */
export function NotesScene({ q, response, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'notes' || q.answer.kind !== 'choice') return null;
  const right = q.answer.value;
  const solved = reveal >= SOLUTION;
  const picked = solved ? right : response?.kind === 'choice' ? response.value : null;
  const shown = solved ? q.scene.notes.map((n) => n.id) : reveal >= 2 ? q.scene.notes.filter((n) => n.id !== right).slice(0, 2).map((n) => n.id) : [];
  return (
    <div className={`scene notes ${bw ? 'bw' : ''}`} data-testid="notes">
      <div className="note-list">
        {q.scene.notes.map((n, i) => (
          <button key={n.id} type="button" className={`paper-note ${picked === n.id ? 'on' : ''}`} onClick={() => setResponse({ kind: 'choice', value: n.id })} disabled={!interactive} aria-pressed={picked === n.id} data-pitch={i} data-testid={`note-${n.id}`}>
            <span>{t(n.label)}</span>
            {n.work && shown.includes(n.id) && <small>{t(n.work)}</small>}
          </button>
        ))}
      </div>
    </div>
  );
}
