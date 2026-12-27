/**
 * Night Hive: the grown-ups' own mode (clock, lives, best scores). It is off in production builds
 * until the owner decides how to publish it: the released app is declared as made for children.
 * `VITE_GROWNUPS=1` (npm run build:advance) switches it on; the dev server always has it.
 */
export const parseGrownUps = (raw: string | undefined, dev: boolean): boolean => (raw === undefined ? dev : raw === '1');
export const GROWN_UPS: boolean = parseGrownUps(import.meta.env?.VITE_GROWNUPS as string | undefined, !!import.meta.env?.DEV);
