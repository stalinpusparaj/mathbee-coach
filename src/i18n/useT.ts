import { useCallback } from 'react';
import type { Msg } from '../engine/types';
import { t, type Lang } from './i18n';
import { useStore } from '../app/store';

let forced: Lang | null = null;
/** QA gallery only: there is no profile there, so the page says which language the pictures use. */
export const forceLang = (lang: Lang | null) => { forced = lang; };

export function useLang(): Lang {
  const own = useStore((s) => s.app.profiles.find((p) => p.id === s.app.activeProfileId)?.language ?? 'en');
  return forced ?? own;
}

export function useT() {
  const lang = useLang();
  return useCallback((m: Msg | string, p?: Msg['p']) => t(m, lang, p), [lang]);
}
