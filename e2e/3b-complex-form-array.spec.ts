import { test, expect, Locator, Page } from '@playwright/test';
import { collectErrors, expectFormValue, optionValues, t } from './support/forms';

const FIRST_ITEM = { amount: 5, color: 'Red' };
const EMPTY_ITEM = { amount: null, color: null };

declare global {
  interface Window {
    survivedTheClick: boolean;
  }
}

const rows = (page: Page): Locator => page.getByTestId(/^item-\d+$/);

test.beforeEach(async ({ page }) => {
  await page.goto('/form-array-complex');
  await expect(page.getByRole('heading', { name: 'Complex Array' })).toBeVisible();
});

test('starts with a single item row', async ({ page }) => {
  await expectFormValue(page).toEqual({ socksId: 15, items: [FIRST_ITEM] });
  await expect(rows(page)).toHaveCount(1);
  await expect(t(page, 'item-0-color')).toHaveValue('Red');
  await expect(t(page, 'item-0-amount')).toHaveValue('5');
});

test('"Buy more" appends an empty item', async ({ page }) => {
  await t(page, 'add').click();

  await expectFormValue(page).toEqual({ socksId: 15, items: [FIRST_ITEM, EMPTY_ITEM] });
  await expect(rows(page)).toHaveCount(2);
});

test('"Buy more" does not submit the surrounding form', async ({ page }) => {
  // The button has no type="button", so only Angular's NgForm keeps the native
  // submit from reloading the page.
  await page.evaluate(() => (window.survivedTheClick = true));

  await t(page, 'add').click();
  await expect(rows(page)).toHaveCount(2);

  expect(await page.evaluate(() => window.survivedTheClick)).toBe(true);
  await expect(page).toHaveURL(/\/form-array-complex$/);
});

test('appends as many rows as the button is clicked', async ({ page }) => {
  await t(page, 'add').click();
  await t(page, 'add').click();
  await t(page, 'add').click();

  await expect(rows(page)).toHaveCount(4);
  await expectFormValue(page).toEqual({ socksId: 15, items: [FIRST_ITEM, EMPTY_ITEM, EMPTY_ITEM, EMPTY_ITEM] });
});

test('a new row starts on a disabled placeholder color', async ({ page }) => {
  await t(page, 'add').click();
  await expect(rows(page)).toHaveCount(2);

  expect(await optionValues(t(page, 'item-1-color'))).toEqual(['null', 'Red', 'Green', 'Yellow', 'Blue']);
  await expect(t(page, 'item-1-color').locator('option').first()).toBeDisabled();
  await expect(t(page, 'item-1-amount')).toHaveValue('');
});

test('fills a newly added row', async ({ page }) => {
  await t(page, 'add').click();

  await t(page, 'item-1-color').selectOption('Blue');
  await t(page, 'item-1-amount').fill('3');

  await expectFormValue(page).toEqual({ socksId: 15, items: [FIRST_ITEM, { amount: 3, color: 'Blue' }] });
});

test('keeps amounts numeric, not the raw input string', async ({ page }) => {
  await t(page, 'item-0-amount').fill('12');

  await expectFormValue(page).toEqual({ socksId: 15, items: [{ amount: 12, color: 'Red' }] });
});

test('writes null for an emptied amount', async ({ page }) => {
  await t(page, 'item-0-amount').fill('');

  await expectFormValue(page).toEqual({ socksId: 15, items: [{ amount: null, color: 'Red' }] });
});

test('deleting a row shifts the remaining rows up', async ({ page }) => {
  await t(page, 'add').click();
  await t(page, 'item-1-color').selectOption('Blue');
  await t(page, 'item-1-amount').fill('3');

  await t(page, 'item-0-delete').click();

  await expect(rows(page)).toHaveCount(1);
  await expectFormValue(page).toEqual({ socksId: 15, items: [{ amount: 3, color: 'Blue' }] });
  await expect(t(page, 'item-0-color')).toHaveValue('Blue');
  await expect(t(page, 'item-0-amount')).toHaveValue('3');
});

test('deleting the last row leaves an empty array', async ({ page }) => {
  await t(page, 'item-0-delete').click();

  await expect(rows(page)).toHaveCount(0);
  await expectFormValue(page).toEqual({ socksId: 15, items: [] });
});

test('deleting a middle row keeps the others in order', async ({ page }) => {
  await t(page, 'add').click();
  await t(page, 'item-1-color').selectOption('Green');
  await t(page, 'item-1-amount').fill('2');
  await t(page, 'add').click();
  await t(page, 'item-2-color').selectOption('Yellow');
  await t(page, 'item-2-amount').fill('9');

  await t(page, 'item-1-delete').click();

  await expectFormValue(page).toEqual({ socksId: 15, items: [FIRST_ITEM, { amount: 9, color: 'Yellow' }] });
});

test('driving the page logs nothing to the console', async ({ page }) => {
  const errors = collectErrors(page);

  await t(page, 'add').click();
  await t(page, 'item-1-color').selectOption('Blue');
  await t(page, 'item-1-amount').fill('3');
  await t(page, 'item-0-delete').click();
  await expect(rows(page)).toHaveCount(1);

  expect(errors).toEqual([]);
});
