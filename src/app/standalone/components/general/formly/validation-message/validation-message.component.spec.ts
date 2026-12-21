import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { FormlyConfig, FormlyFieldConfig } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { ValidationMessageComponent } from './validation-message.component';

describe('ValidationMessageComponent', () => {
  let fixture: ComponentFixture<ValidationMessageComponent>;
  let formlyConfig: jasmine.SpyObj<FormlyConfig>;

  beforeEach(async () => {
    formlyConfig = jasmine.createSpyObj<FormlyConfig>('FormlyConfig', ['getValidatorMessage']);
    formlyConfig.getValidatorMessage.and.callFake(name => (name === 'required' ? 'general.validation.required' : ''));

    await TestBed.configureTestingModule({
      imports: [ValidationMessageComponent],
      providers: [provideTranslateService(), { provide: FormlyConfig, useValue: formlyConfig }],
    }).compileComponents();

    fixture = TestBed.createComponent(ValidationMessageComponent);
  });

  function render(field: FormlyFieldConfig): string | undefined {
    fixture.componentRef.setInput('field', field);
    fixture.detectChanges();
    return message();
  }

  function message(): string | undefined {
    return fixture.nativeElement.querySelector('small')?.textContent?.trim();
  }

  function invalidControl(errors: Record<string, unknown>): FormControl {
    const control = new FormControl('');
    control.setErrors(errors);
    return control;
  }

  it('should show no message for a valid field', () => {
    expect(render({ formControl: new FormControl('Max', Validators.required) })).toBe('');
  });

  it('should show no message for a field without form control', () => {
    expect(render({})).toBe('');
  });

  it('should show the globally registered message of the first error', () => {
    expect(render({ formControl: new FormControl('', Validators.required) })).toBe('general.validation.required');
    expect(formlyConfig.getValidatorMessage).toHaveBeenCalledWith('required');
  });

  it('should prefer the message configured for the field over the global message', () => {
    const field: FormlyFieldConfig = {
      formControl: new FormControl('', Validators.required),
      validation: { messages: { required: 'races.create.validation.day.required' } },
    };

    expect(render(field)).toBe('races.create.validation.day.required');
  });

  it('should prefer the message of a custom validator over the validation messages', () => {
    const field: FormlyFieldConfig = {
      formControl: invalidControl({ year: true }),
      validation: { messages: { year: 'validation.message' } },
      validators: { year: { expression: () => false, message: 'races.create.validation.year' } },
    };

    expect(render(field)).toBe('races.create.validation.year');
  });

  it('should use the message of an async validator', () => {
    const field: FormlyFieldConfig = {
      formControl: invalidControl({ unique: true }),
      asyncValidators: { unique: { expression: () => of(false), message: 'teams.create.validation.unique' } },
    };

    expect(render(field)).toBe('teams.create.validation.unique');
  });

  it('should call message functions with the error and the field', () => {
    const messageFn = jasmine.createSpy('message').and.returnValue('general.validation.min-length');
    const field: FormlyFieldConfig = {
      formControl: invalidControl({ minLength: { requiredLength: 5, actualLength: 2 } }),
      validation: { messages: { minLength: messageFn } },
    };

    expect(render(field)).toBe('general.validation.min-length');
    expect(messageFn).toHaveBeenCalledWith({ requiredLength: 5, actualLength: 2 }, field);
  });

  it('should show messages provided as observable', () => {
    const field: FormlyFieldConfig = {
      formControl: invalidControl({ custom: true }),
      validation: { messages: { custom: () => of('general.validation.custom') } },
    };

    expect(render(field)).toBe('general.validation.custom');
  });

  it('should show the message contained in the error itself', () => {
    expect(render({ formControl: invalidControl({ server: { message: 'general.error.server' } }) })).toBe(
      'general.error.server'
    );
  });

  it('should not show errors that belong to another field path', () => {
    expect(render({ formControl: invalidControl({ match: { errorPath: 'passwordConfirm' } }) })).toBe('');
  });

  it('should update the message when the validity of the field changes', () => {
    const control = new FormControl('', Validators.required);
    render({ formControl: control });

    control.setValue('Max');
    fixture.detectChanges();
    expect(message()).toBe('');

    control.setValue('');
    fixture.detectChanges();
    expect(message()).toBe('general.validation.required');
  });
});
