import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, inject } from '@angular/core';
import { FormlyConfig, FormlyFieldConfig } from '@ngx-formly/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Observable, isObservable, of } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';

/**
 * Component that reads a fields validity status and displays active error messages.
 */
@Component({
  selector: 'app-validation-message',
  imports: [CommonModule, TranslatePipe],
  template: '<small class="my-1">{{ (errorMessage$() | async) || "" | translate }} </small>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ValidationMessageComponent {
  private config = inject(FormlyConfig);

  readonly field = input.required<FormlyFieldConfig>();
  // UC-004 BR-003: The error messages are derived from the input instead of a change hook.
  readonly errorMessage$ = computed<Observable<string>>(
    () =>
      this.field().formControl?.statusChanges.pipe(
        startWith(false),
        switchMap(() => (isObservable(this.errorMessage) ? this.errorMessage : of(this.errorMessage)))
      ) ?? of('')
  );

  get errorMessage(): string | Observable<string> {
    const fieldForm = this.field().formControl;
    for (const error in fieldForm?.errors) {
      if (Object.prototype.hasOwnProperty.call(fieldForm.errors, error)) {
        if (fieldForm.errors[error] !== null && typeof fieldForm.errors[error] === 'object') {
          if (fieldForm.errors[error].errorPath) {
            return '';
          }

          if (fieldForm.errors[error].message) {
            return fieldForm.errors[error].message as string;
          }
        }

        return this.determineErrorMessage(error);
      }
    }
    return '';
  }

  private determineErrorMessage(error: string): string | Observable<string> {
    let message = this.config.getValidatorMessage(error);

    const field = this.field();
    if (field.validation?.messages && field.validation.messages[error]) {
      message = field.validation.messages[error];
    }

    if (field.validators?.[error]?.message) {
      message = field.validators[error].message;
    }

    if (field.asyncValidators?.[error]?.message) {
      message = field.asyncValidators[error].message;
    }

    if (typeof message === 'function') {
      return message(field.formControl?.errors?.[error], field);
    }

    return message;
  }
}
