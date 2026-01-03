import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnChanges } from '@angular/core';
import { FormlyConfig, FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateModule } from '@ngx-translate/core';
import { Observable, isObservable, of } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';

/**
 * Component that reads a fields validity status and displays active error messages.
 */
@Component({
  selector: 'app-validation-message',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: '<small class="my-1">{{ (errorMessage$ | async) || "" | translate }} </small>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ValidationMessageComponent implements OnChanges {
  @Input({ required: true }) field!: FormlyFieldConfig;
  errorMessage$: Observable<string> = of('');

  constructor(private config: FormlyConfig) {}

  ngOnChanges() {
    this.errorMessage$ =
      this.field.formControl?.statusChanges.pipe(
        startWith(false),
        switchMap(() => (isObservable(this.errorMessage) ? this.errorMessage : of(this.errorMessage)))
      ) ?? of('');
  }

  get errorMessage(): string | Observable<string> {
    const fieldForm = this.field.formControl;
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

    if (this.field.validation?.messages && this.field.validation.messages[error]) {
      message = this.field.validation.messages[error];
    }

    if (this.field.validators?.[error]?.message) {
      message = this.field.validators[error].message;
    }

    if (this.field.asyncValidators?.[error]?.message) {
      message = this.field.asyncValidators[error].message;
    }

    if (typeof message === 'function') {
      return message(this.field.formControl?.errors?.[error], this.field);
    }

    return message;
  }
}
