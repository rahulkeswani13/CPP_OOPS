import { expect, test } from '@playwright/test';

/** Built topics in curriculum order. A literal, because this spec runs in Node
 *  and src/curriculum/registry.ts pulls in Vite-only `import.meta.glob` code.
 *  tests/topic-slugs.test.ts fails if this list drifts from TOPICS. */
const SLUGS = [
  'reading-primer',
  'control-flow',
  'functions',
  'headers',
  'oop-thinking',
  'constructors',
  'containers',
  'algorithms',
  'raii',
  'exceptions',
  'smart-pointers',
  'copy-move',
  'shared-ownership',
  'polymorphism',
  'operators',
  'templates-concepts',
  'const-safety',
  'solid-patterns',
  'project-engineering',
  'threads',
] as const;

/** Topics whose first L1 unit is not an option-button quiz: assert the format
 *  badge instead of the "Answer options" group (plan T4 gotcha). Measured:
 *  raii L1 starts with a matching quiz; constructors and copy-move start with
 *  fillblank. */
const FIRST_UNIT_BADGE: Partial<Record<(typeof SLUGS)[number], RegExp>> = {
  raii: /^Matching$/,
  constructors: /^Fill in the blank$/,
  'copy-move': /^Fill in the blank$/,
};

for (const [index, slug] of SLUGS.entries()) {
  test(`${slug}: L1 renders and the footer links to its registry neighbours`, async ({ page }) => {
    await page.goto(`/t/${slug}/l1`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: /^Unit 1:/ })).toBeVisible();
    await expect(page.locator('section[aria-label]').first()).toBeVisible();

    const badge = FIRST_UNIT_BADGE[slug];
    if (badge === undefined) {
      await expect(page.getByRole('group', { name: /answer options/i }).first()).toBeVisible();
    } else {
      await expect(page.getByText(badge).first()).toBeVisible();
    }

    const expectedPrev = index > 0 ? `/t/${SLUGS[index - 1]}` : null;
    const expectedNext = index < SLUGS.length - 1 ? `/t/${SLUGS[index + 1]}` : null;
    const expected = [expectedPrev, expectedNext].filter((href): href is string => href !== null);

    const footer = page.getByRole('navigation', { name: /continue learning/i });
    await expect(footer.getByRole('link')).toHaveCount(expected.length);
    for (const [i, href] of expected.entries()) {
      await expect(footer.getByRole('link').nth(i)).toHaveAttribute('href', href);
    }

    // The back link carries the Previous: label exactly when a Next: exists
    // (lesson 1 has no previous lesson; lesson 20 has no next).
    await expect(footer.getByRole('link', { name: /^← Previous: / })).toHaveCount(expectedPrev === null ? 0 : 1);
    await expect(footer.getByRole('link', { name: /^Next: / })).toHaveCount(expectedNext === null ? 0 : 1);
  });
}

test('answering the first quiz reveals feedback and the explanation', async ({ page }) => {
  await page.goto('/t/threads/l1');
  const options = page.getByRole('group', { name: /answer options/i }).first();
  await options.getByRole('button').first().click();
  await expect(page.getByRole('button', { name: /try again/i })).toBeVisible();
  await expect(page.getByRole('status').first()).toBeVisible();
});
