import { test, expect } from '@playwright/test';

test('form-builder route renders', async ({ page }) => {
  await page.goto('/form-builder');
  await expect(page.getByRole('heading', { name: '2-FormBuilder' })).toBeVisible();
});
