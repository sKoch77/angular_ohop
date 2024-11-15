import { FormControl } from '@angular/forms';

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
): (control: FormControl) => boolean | void {
  return c => {
    const validationResult = validator(c);
    if (!c) {
      return;
    }
    return validationResult?.[name]?.valid ?? true;
  };
}

export class SpecialValidators {
  /**
   * password validator: char + numbers, min length 7
   */
  static password(control: FormControl): { [error: string]: { valid: boolean } } | void {
    const passwordPattern = /^(|(?=[^\s]*[a-zA-Z])(?=[^\s]*[\d])[^\s]*)$/;
    if (!control.value) {
      return;
    }
    return passwordPattern.test(control.value) && control.value.length > 6 ? undefined : { password: { valid: false } };
  }

  static noSpecialChars(control: FormControl): { [error: string]: { valid: boolean } } | void {
    const noSpecialCharsPattern = /^[^<>&@;%*#|_[\]!?~+{}():]*$/;
    return noSpecialCharsPattern.test(control.value) ? undefined : { noSpecialChars: { valid: false } };
  }

  /**
   * Prevent "<" and ">" to avoid usage of HTML tags.
   */
  static noHtmlTags(control: FormControl): { [error: string]: { valid: boolean } } | void {
    const noHtmlTagsPattern = /^[^<>]*$/;
    return noHtmlTagsPattern.test(control.value) ? undefined : { noHtmlTags: { valid: false } };
  }

  static integer(control: FormControl): { [error: string]: { valid: boolean } } | void {
    const integerPattern = /^(?:-?(?:0|[1-9][0-9]*)|)$/;
    return integerPattern.test(control.value) ? undefined : { integer: { valid: false } };
  }

  static email(control: FormControl): { [error: string]: { valid: boolean } } | void {
    /*
     * very simplified email matching
     * - local part mustn't start or end with dot
     * - domain mustn't start or end with dash
     * - no IPs allowed for login emails
     * - only some special characters allowed
     */
    return /^([\w\-~+]+\.)*[\w\-~+]+@(([\w][\w-]*)?[\w]\.)+[a-zA-Z]{2,}$/.test(control.value)
      ? undefined
      : { email: { valid: false } };
  }

  static phone(control: FormControl): { [error: string]: { valid: boolean } } | void {
    /*
     * simplified phone matching
     * - phone number must start with + or digit
     * - number blocks can be separated with hyphens or spaces
     * - number blocks can stand in brackets
     * - phone number must have 7 to 15 digits
     */
    return control.value
      ? /^((?:\+?\d{7,15})$)|^((\(?\d{3}\)?(?: |-)?){2}\(?\d{3,4}\)?)$/.test(control.value)
        ? undefined
        : { phone: { valid: false } }
      : undefined;
  }
}
