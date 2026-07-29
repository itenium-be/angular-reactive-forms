import { test, expect, Page } from '@playwright/test';
import { collectErrors, collectLogs, expectFormValue, logOf, t, VALID_INSS, VALID_INSS_DIGITS } from './support/forms';

const DEBOUNCE_MS = 800;
const SETTLED_MS = DEBOUNCE_MS + 700;

declare global {
  interface Window {
    searchEmissions: string[];
  }
}

/**
 * The search result element renders one line per emission, timestamp included,
 * so counting mutations is the only way to tell "debounced to one emission"
 * apart from "emitted three times".
 */
async function watchSearchResult(page: Page): Promise<void> {
  await page.evaluate(() => {
    const el = document.querySelector('[data-testid="search-result"]')!;
    window.searchEmissions = [];
    new MutationObserver(() => {
      const text = el.textContent!.trim();
      if (text && text !== window.searchEmissions.at(-1)) window.searchEmissions.push(text);
    }).observe(el, { childList: true, characterData: true, subtree: true });
  });
}

const searchEmissions = (page: Page): Promise<string[]> => page.evaluate(() => window.searchEmissions);

test.beforeEach(async ({ page }) => {
  await page.goto('/basic');
  await expect(page.getByRole('heading', { name: '1-Basic' })).toBeVisible();
});

test.describe('search FormControl', () => {
  test('shows no result until something is typed', async ({ page }) => {
    await expect(t(page, 'search-result')).toBeEmpty();
  });

  test('debounces a burst of keystrokes into a single search', async ({ page }) => {
    await watchSearchResult(page);

    await t(page, 'search').pressSequentially('ang');
    await page.waitForTimeout(SETTLED_MS);

    const emissions = await searchEmissions(page);
    expect(emissions).toHaveLength(1);
    expect(emissions[0]).toMatch(/^Searching for 'ang' on \d{1,2}:\d{1,2}:\d{1,2}\.\d+$/);
  });

  test('trims and lowercases the needle', async ({ page }) => {
    await t(page, 'search').fill('  ANGular ');

    await expect(t(page, 'search-result')).toContainText("Searching for 'angular' on");
  });

  test('does not search again when the needle only differs in case or padding', async ({ page }) => {
    await watchSearchResult(page);

    await t(page, 'search').fill('angular');
    await page.waitForTimeout(SETTLED_MS);
    expect(await searchEmissions(page)).toHaveLength(1);

    await t(page, 'search').fill('  ANGULAR  ');
    await page.waitForTimeout(SETTLED_MS);

    expect(await searchEmissions(page)).toHaveLength(1);
  });

  test('searches again for a genuinely different needle', async ({ page }) => {
    await watchSearchResult(page);

    await t(page, 'search').fill('angular');
    await page.waitForTimeout(SETTLED_MS);
    await t(page, 'search').fill('rxjs');
    await page.waitForTimeout(SETTLED_MS);

    const emissions = await searchEmissions(page);
    expect(emissions).toHaveLength(2);
    expect(emissions[1]).toContain("Searching for 'rxjs'");
  });
});

test.describe('FormGroup', () => {
  test('starts out empty, without the disabled birth date', async ({ page }) => {
    await expectFormValue(page).toEqual({ name: '', inss: '' });
    await expect(t(page, 'birthDate')).toHaveValue('');
  });

  test('leaves the birth date disabled', async ({ page }) => {
    await expect(t(page, 'birthDate')).toBeDisabled();
  });

  test('mirrors typed values into the value dump', async ({ page }) => {
    await t(page, 'name').fill('John Doe');

    await expectFormValue(page).toEqual({ name: 'John Doe', inss: '' });
  });

  test('derives the birth date from a formatted INSS', async ({ page }) => {
    await t(page, 'inss').fill(VALID_INSS);

    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');
  });

  test('derives the birth date from an 11-digit INSS', async ({ page }) => {
    await t(page, 'inss').fill(VALID_INSS_DIGITS);

    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');
  });

  test('never derives a birth date from an invalid INSS', async ({ page }) => {
    await t(page, 'inss').fill('123');

    await expect(t(page, 'birthDate')).toHaveValue('');
  });

  test('keeps the last derived birth date when the INSS turns invalid', async ({ page }) => {
    await t(page, 'inss').fill(VALID_INSS);
    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');

    await t(page, 'inss').fill('123');

    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');
  });

  test('keeps the derived birth date out of the value dump', async ({ page }) => {
    await t(page, 'inss').fill(VALID_INSS);
    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');

    await expectFormValue(page).toEqual({ name: '', inss: VALID_INSS });
  });

  test('reset returns the nonNullable name to "" and nulls the nullable INSS', async ({ page }) => {
    await t(page, 'name').fill('John Doe');
    await t(page, 'inss').fill(VALID_INSS);

    await t(page, 'reset').click();

    await expectFormValue(page).toEqual({ name: '', inss: null });
  });

  test('reset clears the derived birth date', async ({ page }) => {
    await t(page, 'inss').fill(VALID_INSS);
    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');

    await t(page, 'reset').click();

    await expect(t(page, 'birthDate')).toHaveValue('');
  });

  test('submit logs the disabled birth date only via getRawValue', async ({ page }) => {
    const logs = collectLogs(page);
    await t(page, 'name').fill('John Doe');
    await t(page, 'inss').fill(VALID_INSS);
    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');

    await t(page, 'submit').click();

    await expect.poll(() => logOf(logs, 'frm.getRawValue()')).toContain('birthDate: 1978-05-20');
    expect(logOf(logs, 'frm.value')).not.toContain('birthDate');
  });

  test('submit does not navigate away', async ({ page }) => {
    await t(page, 'submit').click();

    await expect(page).toHaveURL(/\/basic$/);
  });
});

test('driving the whole page logs nothing to the console', async ({ page }) => {
  const errors = collectErrors(page);

  await t(page, 'search').fill('angular');
  await t(page, 'name').fill('John Doe');
  await t(page, 'inss').fill(VALID_INSS);
  await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');
  await t(page, 'reset').click();
  await page.waitForTimeout(SETTLED_MS);

  expect(errors).toEqual([]);
});
