import { Component, forwardRef, ChangeDetectionStrategy } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { Language } from './LanguageService';

@Component({
    selector: 'app-language-select',
    template: `
    <select class="form-select" [(ngModel)]="value">
      <option value="">Language</option>
      @for (lang of Languages; track lang) {
        <option [value]="lang">{{ lang }}</option>
      }
    </select>
    `,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => LanguageSelectComponent),
            multi: true,
        },
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule]
})
export class LanguageSelectComponent implements ControlValueAccessor {
  Languages = Object.values(Language);

  onChange: (value: string) => void = () => {};
  onTouch: () => void = () => {};
  val = '';

  // Working with <custom-component formGroupName="xxx">
  // <ng-container [formGroup]="controlContainer.control">
  // constructor(public controlContainer: ControlContainer) {}

  get value() {
    return this.val;
  }
  set value(val: string) {
    if (val !== undefined && this.val !== val) {
      this.val = val;
      this.onChange(val);
      this.onTouch();
    }
  }

  writeValue(value: string): void {
    this.value = value;
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouch = fn;
  }
}
