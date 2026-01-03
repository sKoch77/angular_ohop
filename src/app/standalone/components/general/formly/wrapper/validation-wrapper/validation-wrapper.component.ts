import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FieldWrapper } from '@ngx-formly/core';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationMessageComponent } from '../../validation-message/validation-message.component';

/**
 *  Wrapper to provide validation feedback and styling to fields.
 *
 *  @props **required** - special validation case that is considered.
 *
 * @usageNotes
 * This wrapper uses the ``<ish-validation-message>`` and  ``<ish-validation-icons>`` components  to display validation messages
 * and icons depending on the fields validity as well as provide some necessary styling.
 * Refer to the components' documentation for more information.
 */
@Component({
  selector: 'app-validation-wrapper',
  templateUrl: './validation-wrapper.component.html',
  standalone: true,
  imports: [CommonModule, TranslateModule, ValidationMessageComponent],
  changeDetection: ChangeDetectionStrategy.Default,
})
export class ValidationWrapperComponent extends FieldWrapper {
  showValidationIcons() {
    return (
      Object.keys(this.field.validators ?? {}).length ||
      Object.keys(this.field.asyncValidators ?? {}).length ||
      this.field.props?.required
    );
  }
}
