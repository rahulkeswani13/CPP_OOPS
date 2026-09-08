import { afterEach, beforeEach, expect, it, vi } from 'vitest';

let storage: Map<string, string>;
beforeEach(() => {
  vi.resetModules();
  storage = new Map();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string): string | null => storage.get(key) ?? null,
      setItem: (key: string, value: string): void => { storage.set(key, value); },
    },
    addEventListener: vi.fn(),
  });
});
afterEach(() => vi.unstubAllGlobals());

it('retains version-1 legacy flags without assigning them to rewritten RAII questions', async () => {
  storage.set('oop-progress-v1', JSON.stringify({ version: 1, done: { 'raii#L1': true, 'encapsulation#L1': true }, quizzes: { 'raii#L1#0': true } }));
  const progress = await import('../src/progress');
  expect(progress.isDone('raii@ownership-v2#L1')).toBe(false);
  expect(progress.isDone('encapsulation#L1')).toBe(true);
  expect(progress.isQuizAnswered('raii@ownership-v2#L1#owner-versus-borrower')).toBe(false);
  progress.markQuizAnswered('raii@ownership-v2#L1#owner-versus-borrower');
  progress.markQuizAnswered('raii@ownership-v2#L1#owner-versus-borrower');
  expect(progress.countQuizAnswered(['raii@ownership-v2#L1#owner-versus-borrower'])).toBe(1);
  const saved = JSON.parse(storage.get('oop-progress-v1') ?? '{}');
  expect(saved.version).toBe(1);
  expect(saved.done['raii#L1']).toBe(true);
  expect(saved.quizzes['raii#L1#0']).toBe(true);
});

it('keeps a new checkmark usable when storage is unavailable', async () => {
  window.localStorage.setItem = (): never => { throw new Error('blocked'); };
  const progress = await import('../src/progress');
  progress.markQuizAnswered('raii@ownership-v2#L1#owner-versus-borrower');
  expect(progress.isQuizAnswered('raii@ownership-v2#L1#owner-versus-borrower')).toBe(true);
});
