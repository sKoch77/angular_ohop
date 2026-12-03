import { FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { formlyValidation, SpecialValidators } from './special-validators';

describe('SpecialValidators', () => {
  describe('dependentlyRequired', () => {
    function memberGroup(firstName: string, lastName: string, firstNameValidators: ValidatorFn[] = []): FormGroup {
      return new FormGroup(
        {
          firstName: new FormControl(firstName, firstNameValidators),
          lastName: new FormControl(lastName),
        },
        {
          validators: [
            SpecialValidators.dependentlyRequired('firstName', 'lastName') as ValidatorFn,
            SpecialValidators.dependentlyRequired('lastName', 'firstName') as ValidatorFn,
          ],
        }
      );
    }

    it('should not set an error when both controls are empty', () => {
      const group = memberGroup('', '');

      expect(group.get('firstName')?.errors).toBeNull();
      expect(group.get('lastName')?.errors).toBeNull();
    });

    it('should not set an error when both controls are filled', () => {
      const group = memberGroup('Erika', 'Musterfrau');

      expect(group.get('firstName')?.errors).toBeNull();
      expect(group.get('lastName')?.errors).toBeNull();
    });

    it('should mark the empty control as required when the related control has a value', () => {
      const group = memberGroup('', 'Musterfrau');

      expect(group.get('firstName')?.errors).toEqual({ dependentlyRequired: { valid: false } });
      expect(group.get('lastName')?.errors).toBeNull();
      expect(group.valid).toBeFalse();
    });

    it('should remove the error once the related control is cleared', () => {
      const group = memberGroup('', 'Musterfrau');

      group.get('lastName')?.setValue('');

      expect(group.get('firstName')?.errors).toBeNull();
      expect(group.valid).toBeTrue();
    });

    it('should remove the error once the required control is filled', () => {
      const group = memberGroup('', 'Musterfrau');

      group.get('firstName')?.setValue('Erika');

      expect(group.get('firstName')?.errors).toBeNull();
      expect(group.valid).toBeTrue();
    });

    it('should keep other errors of the required control', () => {
      const group = memberGroup('Erika-Maria', '', [Validators.maxLength(5)]);

      expect(group.get('firstName')?.errors).toEqual({ maxlength: { requiredLength: 5, actualLength: 11 } });
    });

    it('should not set errors on the group itself', () => {
      expect(memberGroup('', 'Musterfrau').errors).toBeNull();
    });

    it('should ignore unknown control names', () => {
      const group = new FormGroup(
        { lastName: new FormControl('Musterfrau') },
        { validators: SpecialValidators.dependentlyRequired('firstName', 'lastName') as ValidatorFn }
      );

      expect(group.valid).toBeTrue();
    });
  });

  describe('formlyValidation', () => {
    const control = new FormControl('value');

    it('should return the validity of the named error', () => {
      const validator = formlyValidation('email', () => ({ email: { valid: false } }));

      expect(validator(control)).toBeFalse();
    });

    it('should return true when the validator reports the named error as valid', () => {
      const validator = formlyValidation('email', () => ({ email: { valid: true } }));

      expect(validator(control)).toBeTrue();
    });

    it('should return true when the validator does not report the named error', () => {
      const validator = formlyValidation('email', () => ({ other: { valid: false } }));

      expect(validator(control)).toBeTrue();
    });

    it('should pass the control to the validator', () => {
      const spy = jasmine.createSpy('validator').and.returnValue({});

      formlyValidation('email', spy)(control);

      expect(spy).toHaveBeenCalledOnceWith(control);
    });

    it('should treat a missing control as valid without calling the validator', () => {
      const spy = jasmine.createSpy('validator');

      expect(formlyValidation('email', spy)(undefined as unknown as FormControl)).toBeTrue();
      expect(spy).not.toHaveBeenCalled();
    });
  });
});
