import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FieldWrapper } from '@ngx-formly/core';
import { ValidationMessageComponent } from '../../validation-message/validation-message.component';

/**
 * Wrapper to provide validation feedback and styling to fields.
 *
 * @usageNotes
 * The validation message of the first active error is displayed via the ``<app-validation-message>`` component
 * as soon as the field shows its errors (e.g. after it was touched). Refer to that component for how messages are determined.
 */
// UC-004 BR-002: Formly field types and wrappers keep the inputs of their base class.
@Component({
  selector: 'app-validation-wrapper',
  templateUrl: './validation-wrapper.component.html',
  imports: [ValidationMessageComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ValidationWrapperComponent extends FieldWrapper {}
