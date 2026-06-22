import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Colors } from '../3b-complex-form-array/stock.service';
import { JsonPipe } from '@angular/common';

@Component({
    selector: 'app-form-array-easy',
    templateUrl: './form-array-easy.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, JsonPipe]
})
export class FormArrayEasyComponent {
  Colors = Colors;

  frm: FormGroup<{
    socksId: FormControl<number>;
    colors: FormArray<FormControl<string>>;
  }>;

  constructor(fb: FormBuilder) {
    this.frm = fb.nonNullable.group({
      socksId: 15,
      colors: fb.nonNullable.array(['Red', 'Green', 'Blue']),
    });
  }
}
