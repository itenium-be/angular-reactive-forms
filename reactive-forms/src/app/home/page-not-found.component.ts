import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  template: `
    <h1>404</h1>
`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class PageNotFoundComponent {}
