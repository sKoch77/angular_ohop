import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FieldWrapper } from '@ngx-formly/core';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationMessageComponent } from '../../validation-message/validation-message.component';

/**
 * Wrapper to provide validation feedback and styling to fields.
 *
 * @usageNotes
 * The validation message of the first active error is displayed via the ``<app-validation-message>`` component
 * as soon as the field shows its errors (e.g. after it was touched). Refer to that component for how messages are determined.
 */
@Component({
  selector: 'app-validation-wrapper',
  templateUrl: './validation-wrapper.component.html',
  standalone: true,
  imports: [CommonModule, TranslateModule, ValidationMessageComponent],
  changeDetection: ChangeDetectionStrategy.Default,
})
export class ValidationWrapperComponent extends FieldWrapper {}
