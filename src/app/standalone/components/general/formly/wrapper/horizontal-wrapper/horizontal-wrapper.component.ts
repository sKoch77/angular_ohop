import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FieldWrapper } from '@ngx-formly/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-horizontal-wrapper',
  templateUrl: './horizontal-wrapper.component.html',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  changeDetection: ChangeDetectionStrategy.Default,
})
export class HorizontalWrapperComponent extends FieldWrapper {
  dprops = {
    labelPosition: 'before' as 'before' | 'after' | 'hidden',
    labelClass: 'col-md-3',
    fieldClass: 'col-md-9',
  };
  get keyString() {
    return this.field.key as string;
  }
}
