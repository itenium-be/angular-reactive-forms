import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BasicComponent } from './basic.component';

describe('BasicComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BasicComponent] }).compileComponents();
  });

  it('displays the birth date derived from the INSS as YYYY-MM-DD', () => {
    const fixture = TestBed.createComponent(BasicComponent);
    fixture.detectChanges();

    fixture.componentInstance.frm.get('inss')!.setValue('78.05.20-101.02');
    fixture.detectChanges();

    expect(fixture.componentInstance.frm.getRawValue().birthDate).toBe('1978-05-20');
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input#birthDate');
    expect(input.value).toBe('1978-05-20');
  });
});
