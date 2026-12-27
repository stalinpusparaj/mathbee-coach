import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { TEMPLATES, generateQuestion } from '../../src/engine/registry';
import { hashString } from '../../src/engine/rng';

/**
 * The released Class 1 questions must never drift: saves store only (template, seed, format), so a
 * changed generator or shared helper would change a half-finished session after an update.
 * The fixture was written from the 1.0.0 generators. Re-create it only on purpose (delete the file).
 */
const FILE = join(__dirname, 'fixtures', 'class1-questions.json');
const SEEDS = [1, 42, 977, 65537, 1234567];

function snapshot(): Record<string, number> {
  return Object.fromEntries(
    TEMPLATES.filter((t) => t.category.startsWith('C'))
      .map((t) => [t.id, hashString(JSON.stringify(SEEDS.map((s) => generateQuestion(t.id, s))))]),
  );
}

describe('Class 1 questions stay exactly as released', () => {
  it('every template gives the same question for the same seed', () => {
    const now = snapshot();
    if (!existsSync(FILE)) writeFileSync(FILE, JSON.stringify(now, null, 1) + '\n');
    expect(now).toEqual(JSON.parse(readFileSync(FILE, 'utf8')));
  });
});
