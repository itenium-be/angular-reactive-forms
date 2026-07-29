import { describe, expect, it } from 'vitest';
import { FormBuilder } from '@angular/forms';
import { createForm } from './form-factory';

describe('form-testing', () => {
  it('sets the birthDate from the INSS', () => {
    const context = { fb: new FormBuilder(), subs: [] };
    const frm = createForm(context, 'new-user');

    frm.get('inss')!.setValue('78.05.20-101.02');

    const birthDate = frm.get('birthDate')!.value;
    expect(birthDate?.getFullYear()).toBe(1978);
    expect(birthDate?.getMonth()).toBe(4);
    expect(birthDate?.getDate()).toBe(20);
  });
});
