import { expect, test } from '@playwright/test';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

test('RAII navigation, inline teaching order, and attempt feedback', async ({ page }) => {
  await page.goto('/');
  const topic = page.getByRole('link', { name: /RAII: ownership/ });
  await expect(topic).toContainText('L1, L2, L3, L4');
  await topic.click();
  const contents = page.getByRole('navigation', { name: 'RAII lesson contents' });
  await expect(contents.getByRole('link')).toHaveCount(5);
  const l1 = page.getByRole('region', { name: 'What and why', exact: true });
  await expect(l1.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '4');
  // Traverse forward from a navigation link using the actual keyboard.
  await contents.getByRole('link', { name: 'L1 · What and why' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#raii-L1$/);
  const firstWrong = l1.getByRole('button', { name: 'Every function that reads through the reference' });
  for (let i = 0; i < 12 && !(await firstWrong.evaluate((element) => element === document.activeElement)); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(firstWrong).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(l1.getByText('Not quite — read the note below, then try again.')).toBeVisible();
  await expect(l1.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  await l1.getByRole('button', { name: 'Try again' }).click();
  await l1.getByRole('button', { name: 'The owning wrapper, according to its lifetime and close contract' }).click();
  await expect(l1.getByText('Correct.', { exact: true })).toBeVisible();
  await expect(l1.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  const headingOrder = await l1.locator('h3, [aria-label="Multiple choice"]').evaluateAll((elements) => elements.map((element) => element.tagName === 'H3' ? element.textContent : 'quiz'));
  expect(headingOrder.slice(0, 3)).toEqual(['Who is responsible for cleanup?', 'quiz', 'A real standard-library owner']);
  await contents.getByRole('link', { name: 'L4 · Senior depth' }).click();
  await expect(page.getByRole('heading', { name: 'Senior depth', exact: true })).toBeInViewport();
});

test('new progress is isolated from old RAII flags and survives reload', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('oop-progress-v1') === null) {
      localStorage.setItem('oop-progress-v1', JSON.stringify({ version: 1, done: { 'raii#L1': true, 'encapsulation#L1': true }, quizzes: { 'raii#L1#0': true } }));
    }
  });
  await page.goto('/t/raii');
  const check = page.getByRole('checkbox', { name: 'Mark L1 complete' });
  await expect(check).not.toBeChecked();
  await expect(page.getByRole('progressbar').first()).toHaveAttribute('aria-valuenow', '0');
  await check.check();
  await page.getByRole('button', { name: 'Every function that reads through the reference' }).click();
  await page.reload();
  await expect(check).toBeChecked();
  await expect(page.getByRole('progressbar').first()).toHaveAttribute('aria-valuenow', '1');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('oop-progress-v1') ?? '{}'));
  expect(saved.version).toBe(1);
  expect(saved.done['raii#L1']).toBe(true);
  expect(saved.quizzes['raii@ownership-v2#L1#owner-versus-borrower']).toBe(true);
  await page.getByRole('link', { name: '← Constructors' }).click();
  await page.getByRole('link', { name: 'All topics', exact: true }).click();
  await page.getByRole('link', { name: /RAII: ownership/ }).click();
  await expect(page.getByRole('button', { name: 'Every function that reads through the reference' })).toBeEnabled();
});

test('practice archive contains runnable source and solutions stay hidden until requested', async ({ page }) => {
  await page.goto('/t/raii#raii-practice');
  await expect(page.getByRole('heading', { name: 'Write it. Break it. Explain it.' })).toBeVisible();
  const solution = page.getByRole('group').filter({ has: page.getByText('Solution and self-check: implement a guard', { exact: true }) });
  await expect(solution.getByRole('figure')).toBeHidden();
  await page.getByText('Solution and self-check: implement a guard', { exact: true }).click();
  await expect(solution.getByRole('figure')).toBeVisible();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download all practice files (.tar)' }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('raii-practice.tar');
  const folder = mkdtempSync(join(tmpdir(), 'raii-browser-download-'));
  try {
    await download.saveAs(join(folder, 'practice.tar'));
    execFileSync('tar', ['-xf', 'practice.tar'], { cwd: folder });
    const starter = readFileSync(join(folder, 'practice/raii/guard-basics/starter.cpp'), 'utf8');
    expect(starter).toContain('#include');
    expect(readFileSync(join(folder, 'practice/raii/support/fake_resource.hpp'), 'utf8')).toContain('FakeResource');
    expect(readFileSync(join(folder, 'practice/raii/move-extension/solution.cpp'), 'utf8')).toContain('std::');
    const binary = join(folder, 'downloaded-guard');
    execFileSync(process.env.CXX ?? 'c++', ['-std=c++20', 'practice/raii/guard-basics/solution.cpp', '-o', binary], { cwd: folder, timeout: 20_000 });
    expect(execFileSync(binary, { encoding: 'utf8', timeout: 5_000 })).toContain('PASS: guard-basics');
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('multi-answer cleanup boundary question gives feedback and supports retry', async ({ page }) => {
  await page.goto('/t/raii');
  const quiz = page.getByRole('region', { name: 'Scenario', exact: true }).filter({ hasText: 'Which paths justify' });
  await quiz.getByRole('button', { name: 'Returning normally from its function' }).click();
  await quiz.getByRole('button', { name: 'Unwinding its scope to a matching exception handler outside that scope' }).click();
  await quiz.getByRole('button', { name: 'Submit choices' }).click();
  await expect(quiz.getByText('Correct.', { exact: true })).toBeVisible();
  await quiz.getByRole('button', { name: 'Try again' }).click();
  await expect(quiz.getByRole('button', { name: 'Returning normally from its function' })).toHaveAttribute('aria-pressed', 'false');
});

test('RAII remains readable on mobile in both themes with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/t/raii');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('navigation', { name: 'RAII lesson contents' }).getByRole('link', { name: 'C++ practice' }).click();
  await expect(page.getByRole('heading', { name: 'Write it. Break it. Explain it.' })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});
