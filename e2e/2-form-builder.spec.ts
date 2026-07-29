import { test, expect, Locator, Page } from '@playwright/test';
import {
  BAD_CHECKSUM_INSS,
  collectErrors,
  collectLogs,
  expectFormValue,
  logOf,
  optionValues,
  PRISTINE_PERSON,
  t,
  VALID_INSS,
} from './support/forms';

// 2-FormBuilder builds a nullable group, so `frm.reset()` nulls every control
// instead of restoring the initial values. 4-FormTesting builds the same UI with
// `fb.nonNullable`; form-testing.spec.ts asserts the other half of that contrast.
const NULLED_PERSON = {
  name: null,
  inss: null,
  eula: null,
  country: null,
  address: { street: null, city: null },
  business: { active: null, name: null, tax: null, correspondence: null },
};

const errorItem = (page: Page, prop: string): Locator =>
  t(page, 'invalid-alert')
    .getByRole('listitem')
    .filter({ has: page.getByText(new RegExp(`^${prop}$`)) });

async function fillValid(page: Page): Promise<void> {
  await t(page, 'name').fill('John Doe');
  await t(page, 'eula').check();
  await t(page, 'inss').fill(VALID_INSS);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/form-builder');
  await expect(page.getByRole('heading', { name: '2-FormBuilder' })).toBeVisible();
});

test.describe('initial state', () => {
  test('starts with the pristine person, without the disabled birth date', async ({ page }) => {
    await expectFormValue(page).toEqual(PRISTINE_PERSON);
  });

  test('leaves the birth date disabled', async ({ page }) => {
    await expect(t(page, 'birthDate')).toBeDisabled();
  });

  test('submit is disabled on a pristine, invalid form', async ({ page }) => {
    await expect(t(page, 'submit')).toBeDisabled();
  });

  test('hides the error alert while the form is still pristine', async ({ page }) => {
    await expect(t(page, 'invalid-alert')).toBeHidden();
  });

  test('hides the business fields until the user is a business user', async ({ page }) => {
    await expect(t(page, 'business-name')).toBeHidden();
    await expect(t(page, 'business-tax')).toBeHidden();
    await expect(t(page, 'correspondence-email')).toBeHidden();
  });

  test('offers every country plus an empty placeholder', async ({ page }) => {
    expect(await optionValues(t(page, 'country'))).toEqual(['', 'Belgium', 'Netherlands', 'Germany', 'France']);
    await expect(t(page, 'country')).toHaveValue('');
  });
});

test.describe('validation', () => {
  test('reports the required name and EULA once the form is dirty', async ({ page }) => {
    await t(page, 'name').fill('x');
    await t(page, 'name').fill('');

    await expect(t(page, 'invalid-alert')).toContainText("status 'INVALID'");
    await expect(errorItem(page, 'name')).toContainText('"required": true');
    await expect(errorItem(page, 'eula')).toContainText('"required": true');
  });

  test('reports a too short INSS', async ({ page }) => {
    await t(page, 'inss').fill('7805201010');

    await expect(errorItem(page, 'inss')).toContainText('"requiredLength": 11');
    await expect(errorItem(page, 'inss')).toContainText('"actualLength": 10');
  });

  test('reports a too long INSS', async ({ page }) => {
    await t(page, 'inss').fill('78.05.20-101.0234');

    await expect(errorItem(page, 'inss')).toContainText('"requiredLength": 15');
    await expect(errorItem(page, 'inss')).toContainText('"actualLength": 17');
  });

  test('reports an INSS with the right shape but a failing checksum', async ({ page }) => {
    await t(page, 'inss').fill(BAD_CHECKSUM_INSS);

    await expect(errorItem(page, 'inss')).toContainText('"inss": true');
    await expect(t(page, 'submit')).toBeDisabled();
  });

  test('accepts an empty INSS: only name and EULA are mandatory', async ({ page }) => {
    await t(page, 'name').fill('John Doe');
    await t(page, 'eula').check();

    await expect(t(page, 'submit')).toBeEnabled();
    await expect(t(page, 'invalid-alert')).toBeHidden();
  });

  test('invalid INSS keeps the form invalid and surfaces the error alert', async ({ page }) => {
    await t(page, 'name').fill('John Doe');
    await t(page, 'eula').check();
    await t(page, 'inss').fill('123'); // too short + bad checksum

    await expect(t(page, 'invalid-alert')).toBeVisible();
    await expect(t(page, 'submit')).toBeDisabled();
  });

  test('unchecking the EULA invalidates an otherwise valid form', async ({ page }) => {
    await fillValid(page);
    await expect(t(page, 'submit')).toBeEnabled();

    await t(page, 'eula').uncheck();

    await expect(t(page, 'submit')).toBeDisabled();
    await expect(errorItem(page, 'eula')).toContainText('"required": true');
  });

  test('the disabled birth date never blocks submitting, despite being required', async ({ page }) => {
    await t(page, 'name').fill('John Doe');
    await t(page, 'eula').check();

    await expect(t(page, 'birthDate')).toHaveValue('');
    await expect(t(page, 'submit')).toBeEnabled();
  });

  test('rendering the error alert logs nothing to the console', async ({ page }) => {
    const errors = collectErrors(page);

    await t(page, 'eula').check();

    await expect(t(page, 'invalid-alert')).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe('birth date derived from the INSS', () => {
  test('valid input enables submit and derives the birth date', async ({ page }) => {
    await fillValid(page);

    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');
    await expect(t(page, 'submit')).toBeEnabled();
    await expect(t(page, 'json')).toContainText('John Doe');
  });

  test('clears the derived birth date when the INSS turns invalid', async ({ page }) => {
    await t(page, 'inss').fill(VALID_INSS);
    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');

    await t(page, 'inss').fill('123');

    await expect(t(page, 'birthDate')).toHaveValue('');
  });

  test('clears the derived birth date when the INSS is emptied', async ({ page }) => {
    await t(page, 'inss').fill(VALID_INSS);
    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');

    await t(page, 'inss').fill('');

    await expect(t(page, 'birthDate')).toHaveValue('');
  });
});

test.describe('nested groups', () => {
  test('writes the address into its own group', async ({ page }) => {
    await t(page, 'street').fill('Brusselsesteenweg 200');
    await t(page, 'city').fill('9400 Ninove');

    await expectFormValue(page).toMatchObject({ address: { street: 'Brusselsesteenweg 200', city: '9400 Ninove' } });
  });

  test('writes the selected country', async ({ page }) => {
    await t(page, 'country').selectOption('Belgium');

    await expectFormValue(page).toMatchObject({ country: 'Belgium' });
  });

  test('reveals the business fields when the business checkbox is checked', async ({ page }) => {
    await t(page, 'business-active').check();

    await expect(t(page, 'business-name')).toBeVisible();
    await expect(t(page, 'business-tax')).toBeVisible();
    await expectFormValue(page).toMatchObject({ business: { active: true } });
  });

  test('hides the business fields again when it is unchecked', async ({ page }) => {
    await t(page, 'business-active').check();
    await expect(t(page, 'business-name')).toBeVisible();

    await t(page, 'business-active').uncheck();

    await expect(t(page, 'business-name')).toBeHidden();
    await expectFormValue(page).toMatchObject({ business: { active: false } });
  });

  test('writes the business fields into the business group', async ({ page }) => {
    await t(page, 'business-active').check();
    await t(page, 'business-name').fill('itenium');
    await t(page, 'business-tax').fill('BE0123456789');

    await expectFormValue(page).toMatchObject({
      business: { active: true, name: 'itenium', tax: 'BE0123456789' },
    });
  });

  test('defaults correspondence to Email and switches to Post', async ({ page }) => {
    await t(page, 'business-active').check();
    await expect(t(page, 'correspondence-email')).toBeChecked();

    await t(page, 'correspondence-post').check();

    await expect(t(page, 'correspondence-email')).not.toBeChecked();
    await expectFormValue(page).toMatchObject({ business: { correspondence: 'Post' } });
  });
});

test.describe('reset', () => {
  test('nulls every control instead of restoring the initial values', async ({ page }) => {
    await fillValid(page);
    await t(page, 'street').fill('Brusselsesteenweg 200');

    await t(page, 'reset').click();

    await expectFormValue(page).toEqual(NULLED_PERSON);
  });

  test('leaves the business fields visible, because active becomes null, not false', async ({ page }) => {
    await expect(t(page, 'business-name')).toBeHidden();

    await t(page, 'reset').click();

    await expect(t(page, 'business-name')).toBeVisible();
  });

  test('hides the error alert by making the form pristine again', async ({ page }) => {
    await t(page, 'eula').check();
    await expect(t(page, 'invalid-alert')).toBeVisible();

    await t(page, 'reset').click();

    await expect(t(page, 'invalid-alert')).toBeHidden();
  });

  test('clears the derived birth date', async ({ page }) => {
    await t(page, 'inss').fill(VALID_INSS);
    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');

    await t(page, 'reset').click();

    await expect(t(page, 'birthDate')).toHaveValue('');
  });
});

test.describe('submit', () => {
  test('logs the disabled birth date only via getRawValue', async ({ page }) => {
    const logs = collectLogs(page);
    await fillValid(page);
    await expect(t(page, 'birthDate')).toHaveValue('1978-05-20');

    await t(page, 'submit').click();

    await expect.poll(() => logOf(logs, 'frm.getRawValue()')).toContain('birthDate: 1978-05-20');
    expect(logOf(logs, 'frm.value')).not.toContain('birthDate');
  });

  test('does not navigate away', async ({ page }) => {
    await fillValid(page);

    await t(page, 'submit').click();

    await expect(page).toHaveURL(/\/form-builder$/);
  });
});
