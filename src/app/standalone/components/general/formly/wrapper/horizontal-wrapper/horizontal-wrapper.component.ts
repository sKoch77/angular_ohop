import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FieldWrapper } from '@ngx-formly/core';
import { TranslatePipe } from '@ngx-translate/core';

// UC-004 BR-002: Formly field types and wrappers keep the inputs of their base class.
@Component({
  selector: 'app-horizontal-wrapper',
  templateUrl: './horizontal-wrapper.component.html',
  imports: [CommonModule, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.Eager,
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
