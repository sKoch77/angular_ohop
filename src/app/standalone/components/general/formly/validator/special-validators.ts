import { FormControl, FormGroup, ValidationErrors } from '@angular/forms';

/**
 * A helper function that transforms the special validators to a formly-usable function.
 *
 * @param name the error to be extracted from the validator
 * @param validator the validator that should be transformed
 * @returns a function that conforms the type signature formly expects.
 *
 * @usageNotes
 * Refer to the [`FormlyFieldConfig.validators`](https://github.com/ngx-formly/ngx-formly/blob/main/src/core/src/lib/models/fieldconfig.ts#L60) type definition for an explanation of the necessary validator format.
 *
 */
export function formlyValidation<T extends (control: FormControl) => { [error: string]: { valid: boolean } }>(
  name: string,
  validator: T
): (control: FormControl) => boolean {
  return c => {
    if (!c) {
      return true;
    }
    const validationResult = validator(c);
    return validationResult?.[name]?.valid ?? true;
  };
}

export class SpecialValidators {
  /**
   * A form control is required if a related form control is not empty.
   *
   * The Validator has to be attached to the parent form group containing both controls under investigation.
   * The 'dependentlyRequired' error is set for the first argument control name if it is empty but the related control has a value.
   *
   */
  static dependentlyRequired(requiredControlName: string, relatedControlName: string) {
    return (group: FormGroup): ValidationErrors | null => {
      const requiredControl = group.get(requiredControlName);
      const relatedControl = group.get(relatedControlName);
      const otherErrorKeys = Object.keys(requiredControl?.errors || {}).filter(x => x !== 'dependentlyRequired');

      if (requiredControl && !otherErrorKeys.length) {
        requiredControl.setErrors(
          !relatedControl?.value || requiredControl.value ? null : { dependentlyRequired: { valid: false } }
        );
      }
      // the error is set on the dependent control, the group itself stays valid
      return null;
    };
  }
}
