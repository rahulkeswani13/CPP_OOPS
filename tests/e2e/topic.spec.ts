import { expect, test } from '@playwright/test';

test('index lists topics, lesson plays, checkmark persists', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: /learn c\+\+ oops/i }),
  ).toBeVisible();
  const topicLink = page.getByRole('link', { name: /encapsulation/i });
  await expect(topicLink).toBeVisible();
  await topicLink.click();
  await expect(page).toHaveURL(/\/t\/encapsulation/);
  await expect(
    page.getByRole('heading', { name: /encapsulation/i }).first(),
  ).toBeVisible();

  // Answer the first MCQ: explanation reveals itself.
  const options = page.getByRole('group', { name: /answer options/i }).first();
  await options.getByRole('button').first().click();
  await expect(page.getByText(/private data plus public actions/i)).toBeVisible();

  // Check the first section complete, reload, still checked.
  const checkbox = page.getByRole('checkbox').first();
  await checkbox.check();
  await expect(checkbox).toBeChecked();
  await page.reload();
  await expect(page.getByRole('checkbox').first()).toBeChecked();
});

test('keyboard-only: tab to first option and answer with Enter', async ({
  page,
}) => {
  await page.goto('/t/encapsulation');
  const firstOption = page
    .getByRole('group', { name: /answer options/i })
    .first()
    .getByRole('button')
    .first();
  await firstOption.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/private data plus public actions/i)).toBeVisible();
});
