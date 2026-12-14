import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FieldType, FieldTypeConfig, FormlyFieldConfig, FormlyModule, provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { ValidationWrapperComponent } from './validation-wrapper.component';

@Component({
  imports: [ReactiveFormsModule, FormlyModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<input class="test-input" [formControl]="formControl" [formlyAttributes]="field" />`,
})
class TestInputTypeComponent extends FieldType<FieldTypeConfig> {}

@Component({
  imports: [ReactiveFormsModule, FormlyModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<form [formGroup]="form"><formly-form [form]="form" [fields]="fields" [model]="model" /></form>`,
})
class HostComponent {
  form: FormGroup = new FormGroup({});
  model = {};
  fields: FormlyFieldConfig[] = [];
}

describe('ValidationWrapperComponent', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore({
          types: [{ name: 'test-input', component: TestInputTypeComponent }],
          wrappers: [{ name: 'validation', component: ValidationWrapperComponent }],
          validationMessages: [{ name: 'required', message: 'general.validation.required' }],
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
  });

  function render(field: Partial<FormlyFieldConfig> = {}): HTMLElement {
    fixture.componentInstance.fields = [{ key: 'firstName', type: 'test-input', wrappers: ['validation'], ...field }];
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('app-validation-wrapper > div');
  }

  function touch(): void {
    fixture.componentInstance.form.get('firstName')?.markAsTouched();
    fixture.detectChanges();
  }

  function validationMessage(wrapper: HTMLElement): string | undefined {
    return wrapper.querySelector('app-validation-message')?.textContent?.trim();
  }

  it('should render the wrapped field', () => {
    expect(render().querySelector('input.test-input')).not.toBeNull();
  });

  it('should not show an error for an untouched invalid field', () => {
    const wrapper = render({ props: { required: true } });

    expect(wrapper.classList).not.toContain('has-error');
    expect(wrapper.querySelector('app-validation-message')).toBeNull();
  });

  it('should show the validation message of a touched invalid field', () => {
    const wrapper = render({ props: { required: true } });

    touch();

    expect(wrapper.classList).toContain('has-error');
    expect(validationMessage(wrapper)).toBe('general.validation.required');
  });

  it('should show the field specific validation message', () => {
    const wrapper = render({
      props: { required: true },
      validation: { messages: { required: 'race.registration.form.first-name.required' } },
    });

    touch();

    expect(validationMessage(wrapper)).toBe('race.registration.form.first-name.required');
  });

  it('should not show an error for a touched valid field', () => {
    const wrapper = render({ props: { required: true } });
    fixture.componentInstance.form.get('firstName')?.setValue('Erika');

    touch();

    expect(wrapper.classList).not.toContain('has-error');
    expect(wrapper.querySelector('app-validation-message')).toBeNull();
  });

  it('should hide the error once the field becomes valid', () => {
    const wrapper = render({ props: { required: true } });
    touch();

    fixture.componentInstance.form.get('firstName')?.setValue('Erika');
    fixture.detectChanges();

    expect(wrapper.classList).not.toContain('has-error');
    expect(wrapper.querySelector('app-validation-message')).toBeNull();
  });

  it('should show the error immediately when the field forces showing validation', () => {
    const wrapper = render({ props: { required: true }, validation: { show: true } });

    expect(wrapper.classList).toContain('has-error');
    expect(validationMessage(wrapper)).toBe('general.validation.required');
  });
});
