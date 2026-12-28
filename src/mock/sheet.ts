import type { AnswerSpec } from '../engine/types';
import { t, type Lang } from '../i18n/i18n';

/** The choices printed under a worksheet question: "a) 24    b) 42". Null when the picture carries its own letters (A, B, C…). */
export function sheetOptions(a: Extract<AnswerSpec, { kind: 'choice' }>, lang: Lang): string | null {
  if (a.options.every((o) => o.label.k === 'label.letter') && a.byScene) return null;
  return a.options.map((o, i) => `${String.fromCharCode(97 + i)}) ${t(o.label, lang)}`).join('    ');
}
