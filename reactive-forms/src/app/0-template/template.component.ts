import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JsonPipe } from '@angular/common';

type Hero = {
  name: string;
  alterEgo: string;
  power: string;
};


@Component({
    selector: 'app-template',
    templateUrl: './template.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, JsonPipe]
})
export class TemplateComponent {
  model: Hero = { name: '', alterEgo: '', power: '' };

  powers = ['Really Smart', 'Super Flexible', 'Super Hot', 'Weather Changer'];

  submit() {}
}
