import { expect, test } from '@playwright/test';

const FIRST_UNIT_ID = 'oop-thinking@curriculum-v1#l1#l1-struct-class-defaults';

test('index lists topics, a lesson plays, and completion persists', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /learn c\+\+ oops/i })).toBeVisible();

  const topicLink = page.getByRole('link', { name: /encapsulation/i });
  await expect(topicLink).toBeVisible();
  await topicLink.click();
  await expect(page).toHaveURL(/\/t\/oop-thinking\/l1/);
  await expect(page.getByRole('heading', { name: /objects · l1/i })).toBeVisible();

  // The first L1 unit is an MCQ. Answer correctly: correct-only completion
  // marks the unit done and the explanation reveals.
  const options = page.getByRole('group', { name: /answer options/i }).first();
  await options
    .getByRole('button', { name: /a struct defaults to public members/i })
    .click();
  await expect(page.getByText(/same machine, different defaults/i)).toBeVisible();
  await expect(page.getByText('Unit completed')).toBeVisible();

  const stored = await page.evaluate(() => window.localStorage.getItem('oop-progress-v1'));
  expect(stored).toContain(FIRST_UNIT_ID);

  await page.reload();
  await expect(page.getByText('Unit completed')).toBeVisible();
});

test('keyboard-only: focus the first option and answer with Enter', async ({ page }) => {
  await page.goto('/t/oop-thinking/l1');
  const firstOption = page
    .getByRole('group', { name: /answer options/i })
    .first()
    .getByRole('button')
    .first();
  await firstOption.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/same machine, different defaults/i)).toBeVisible();
});

test('opening a lesson from a scrolled index starts at the top', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  // The last card sits at the bottom of the scrolled index; click it from there.
  await page.getByRole('link', { name: /threads and synchronization/i }).click();
  await expect(page).toHaveURL(/\/t\/threads\/l1/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
