import { test, expect } from '@playwright/test';
import { collectErrors } from './support/forms';

const EXERCISES = [
  { link: '1-Basics', url: '/basic', heading: '1-Basic' },
  { link: '2-Form Builder', url: '/form-builder', heading: '2-FormBuilder' },
  { link: '3-Form Array : Easy', url: '/form-array-easy', heading: 'Easy Array' },
  { link: '3-Form Array : Complex', url: '/form-array-complex', heading: 'Complex Array' },
  { link: '4-Form Testing', url: '/form-testing/new-user', heading: '4-FormTesting' },
];

for (const exercise of EXERCISES) {
  test(`the home page links to ${exercise.link}`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');

    await page.getByRole('link', { name: exercise.link, exact: true }).click();

    await expect(page).toHaveURL(new RegExp(`${exercise.url}$`));
    await expect(page.getByRole('heading', { name: exercise.heading })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test(`${exercise.url} renders on a deep link`, async ({ page }) => {
    const errors = collectErrors(page);

    await page.goto(exercise.url);

    await expect(page.getByRole('heading', { name: exercise.heading })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('an unknown route renders the 404 page', async ({ page }) => {
  await page.goto('/does-not-exist');

  await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
});
