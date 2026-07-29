import { test, expect, Page } from '@playwright/test';

// Behaviour-level net: asserts user-visible outcomes via data-testid, NOT
// Angular form internals (no formControlName selectors). This is what lets
// the suite stay green across the Reactive Forms -> Signal Forms migration.

const VALID_INSS = '78.05.20-101.02'; // checksum-valid; derives birthDate 1978-05-20

const t = (page: Page, id: string) => page.getByTestId(id);

test.beforeEach(async ({ page }) => {
  await page.goto('/form-builder');
  await expect(page.getByRole('heading', { name: '2-FormBuilder' })).toBeVisible();
});

test('submit is disabled on a pristine, invalid form', async ({ page }) => {
  await expect(t(page, 'submit')).toBeDisabled();
});

test('valid input enables submit and derives birth date from INSS', async ({ page }) => {
  await t(page, 'name').fill('John Doe');
  await t(page, 'eula').check();
  await t(page, 'inss').fill(VALID_INSS);

  // INSS drives the (disabled) birth-date field
  await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');
  await expect(t(page, 'submit')).toBeEnabled();
  await expect(t(page, 'json')).toContainText('John Doe');
});

test('invalid INSS keeps the form invalid and surfaces the error alert', async ({ page }) => {
  await t(page, 'name').fill('John Doe');
  await t(page, 'eula').check();
  await t(page, 'inss').fill('123'); // too short + bad checksum

  await expect(t(page, 'invalid-alert')).toBeVisible();
  await expect(t(page, 'submit')).toBeDisabled();
});
