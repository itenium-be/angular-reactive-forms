import { test, expect } from '@playwright/test';
import { collectErrors, expectFormValue, optionValues, t } from './support/forms';

const INITIAL = { socksId: 15, colors: ['Red', 'Green', 'Blue'] };

test.beforeEach(async ({ page }) => {
  await page.goto('/form-array-easy');
  await expect(page.getByRole('heading', { name: 'Easy Array' })).toBeVisible();
});

test('starts with one select per color in the array', async ({ page }) => {
  await expectFormValue(page).toEqual(INITIAL);
  await expect(t(page, 'color-0')).toHaveValue('Red');
  await expect(t(page, 'color-1')).toHaveValue('Green');
  await expect(t(page, 'color-2')).toHaveValue('Blue');
});

test('renders exactly as many selects as the array has entries', async ({ page }) => {
  await expect(page.getByTestId(/^color-\d+$/)).toHaveCount(3);
});

test('offers every color plus an empty placeholder in each select', async ({ page }) => {
  for (const id of ['color-0', 'color-1', 'color-2']) {
    expect(await optionValues(t(page, id))).toEqual(['', 'Red', 'Green', 'Yellow', 'Blue']);
  }
});

test('writes a changed color to its own index only', async ({ page }) => {
  await t(page, 'color-1').selectOption('Yellow');

  await expectFormValue(page).toEqual({ socksId: 15, colors: ['Red', 'Yellow', 'Blue'] });
});

test('writes an empty string when the placeholder is selected', async ({ page }) => {
  await t(page, 'color-0').selectOption('');

  await expectFormValue(page).toEqual({ socksId: 15, colors: ['', 'Green', 'Blue'] });
});

test('accepts the same color twice: nothing guards against duplicates yet', async ({ page }) => {
  await t(page, 'color-1').selectOption('Red');

  await expectFormValue(page).toEqual({ socksId: 15, colors: ['Red', 'Red', 'Blue'] });
});

test('keeps the socks id numeric', async ({ page }) => {
  await t(page, 'socksId').fill('42');

  await expectFormValue(page).toEqual({ ...INITIAL, socksId: 42 });
});

test('writes null for an emptied socks id, despite the nonNullable group', async ({ page }) => {
  await t(page, 'socksId').fill('');

  await expectFormValue(page).toEqual({ ...INITIAL, socksId: null });
});

test('driving the page logs nothing to the console', async ({ page }) => {
  const errors = collectErrors(page);

  await t(page, 'socksId').fill('42');
  await t(page, 'color-0').selectOption('Yellow');
  await expectFormValue(page).toEqual({ socksId: 42, colors: ['Yellow', 'Green', 'Blue'] });

  expect(errors).toEqual([]);
});
