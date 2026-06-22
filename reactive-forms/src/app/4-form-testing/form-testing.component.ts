import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { getFormValidationErrors, ValidationResult } from '../../models/helpers';
import { Countries } from '../../models/data';
import { createForm, PersonInfo } from './form-factory';
import { JsonPipe } from '@angular/common';


@Component({
    selector: 'app-form-testing',
    templateUrl: './form-testing.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, JsonPipe]
})
export class FormTestingComponent implements OnDestroy {
  Countries = Countries;

  frm: FormGroup<PersonInfo>;
  subs: Subscription[] = [];

  constructor(fb: FormBuilder, route: ActivatedRoute) {
    const context = { fb, subs: this.subs };
    const userId: string | 'new-user' = route.snapshot.params['id'];
    this.frm = createForm(context, userId);
  }

  submit(): void {
    console.log('frm.value', this.frm.value);
    console.log('frm.getRawValue()', this.frm.getRawValue());
  }

  ngOnDestroy(): void {
    this.subs.forEach(sub => sub.unsubscribe());
  }

  getFormValidationErrors(): ValidationResult[] {
    return getFormValidationErrors(this.frm);
  }
}
