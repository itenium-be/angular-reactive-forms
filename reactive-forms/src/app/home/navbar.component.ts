import { Language, LanguageService } from '../5-ControlValueAccessor/LanguageService';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';
import { LanguageSelectComponent } from '../5-ControlValueAccessor/LanguageSelect';

@Component({
    selector: 'app-navbar',
    templateUrl: './navbar.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, FormsModule, ReactiveFormsModule, LanguageSelectComponent, TranslateModule]
})
export class NavbarComponent {
  langFrm = new FormGroup({
    language: new FormControl(''),
  });

  constructor(langService: LanguageService, translate: TranslateService) {
    this.langFrm.get('language')!.valueChanges.subscribe(lang => {
      translate.use(lang as string);
      langService.lang$.next(lang as Language);
    });
  }
}
