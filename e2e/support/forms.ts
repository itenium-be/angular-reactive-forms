import { expect, Locator, Page } from '@playwright/test';

// Behaviour-level helpers: everything is asserted through data-testid and
// user-visible output, NOT through Angular form internals (no formControlName
// selectors). That is what lets this suite run unchanged against both the
// Reactive Forms and the Signal Forms implementation.

/** Checksum-valid INSS; derives birth date 1978-05-20. */
export const VALID_INSS = '78.05.20-101.02';

/** The same number in the alternative 11-digit notation. */
export const VALID_INSS_DIGITS = '78052010102';

/** Correct length and shape, failing checksum. */
export const BAD_CHECKSUM_INSS = '78.05.20-101.03';

export const t = (page: Page, id: string): Locator => page.getByTestId(id);

// Angular reports NG0100/NG0956 to the console without failing the render, so a
// purely DOM-level assertion would stay green while the page misbehaves.
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', msg => msg.type() === 'error' && errors.push(msg.text()));
  page.on('pageerror', err => errors.push(err.message));
  return errors;
}

export function collectLogs(page: Page): string[] {
  const logs: string[] = [];
  page.on('console', msg => msg.type() === 'log' && logs.push(msg.text()));
  return logs;
}

/** The submit handlers dump both projections; picks one out of `collectLogs`. */
export const logOf = (logs: string[], prefix: 'frm.value' | 'frm.getRawValue()'): string =>
  logs.find(log => log.startsWith(prefix)) ?? '';

async function formValue(page: Page): Promise<unknown> {
  const raw = await t(page, 'json').innerText();
  return JSON.parse(raw.slice(raw.indexOf('{')));
}

/**
 * Asserts on the `frm.value | json` dump every exercise renders.
 * Polls: change detection settles a tick after the interaction, so a single
 * read races it.
 */
export const expectFormValue = (page: Page) => expect.poll(() => formValue(page));

export async function optionValues(select: Locator): Promise<string[]> {
  // evaluateAll resolves to [] instead of waiting when the select is not
  // rendered yet, which silently passes a "no options" assertion.
  await select.waitFor();
  return select.locator('option').evaluateAll(options => options.map(o => (o as HTMLOptionElement).value));
}

/** The shared Person form of 2-FormBuilder and 4-FormTesting, untouched. */
export const PRISTINE_PERSON = {
  name: '',
  inss: '',
  eula: false,
  country: '',
  address: { street: '', city: '' },
  business: { active: false, name: '', tax: '', correspondence: 'Email' },
};
