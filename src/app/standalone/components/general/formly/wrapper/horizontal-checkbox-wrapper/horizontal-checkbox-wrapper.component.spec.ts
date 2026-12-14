import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FieldType, FieldTypeConfig, FormlyFieldConfig, FormlyModule, provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { HorizontalCheckboxWrapperComponent } from './horizontal-checkbox-wrapper.component';

@Component({
  imports: [ReactiveFormsModule, FormlyModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<input type="checkbox" class="test-checkbox" [formControl]="formControl" [formlyAttributes]="field" />`,
})
class TestCheckboxTypeComponent extends FieldType<FieldTypeConfig> {}

@Component({
  imports: [ReactiveFormsModule, FormlyModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<form [formGroup]="form"><formly-form [form]="form" [fields]="fields" [model]="model" /></form>`,
})
class HostComponent {
  form = new FormGroup({});
  model = {};
  fields: FormlyFieldConfig[] = [];
}

describe('HorizontalCheckboxWrapperComponent', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore({
          types: [
            { name: 'test-checkbox', component: TestCheckboxTypeComponent },
            { name: 'app-checkbox-field', component: TestCheckboxTypeComponent },
          ],
          wrappers: [{ name: 'form-field-checkbox-horizontal', component: HorizontalCheckboxWrapperComponent }],
          validationMessages: [{ name: 'required', message: 'general.validation.required' }],
        }),
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', { 'gender.title': 'Geschlecht', 'gender.label': 'weiblich' });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(HostComponent);
  });

  function render(field: Partial<FormlyFieldConfig> = {}): HTMLElement {
    fixture.componentInstance.fields = [
      { key: 'gender', type: 'test-checkbox', wrappers: ['form-field-checkbox-horizontal'], ...field },
    ];
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function wrapper(element: HTMLElement): HTMLElement {
    return element.querySelector('app-horizontal-checkbox-wrapper > div') as HTMLElement;
  }

  function fieldColumn(element: HTMLElement): HTMLElement {
    return wrapper(element).querySelector(':scope > .col-form-label:last-child') as HTMLElement;
  }

  function titleColumn(element: HTMLElement): HTMLElement | null {
    const columns = wrapper(element).querySelectorAll(':scope > .col-form-label');
    return columns.length > 1 ? (columns[0] as HTMLElement) : null;
  }

  it('should render the wrapped field', () => {
    expect(fieldColumn(render()).querySelector('input.test-checkbox')).not.toBeNull();
  });

  describe('title', () => {
    it('should show the translated title in the default title column', () => {
      const title = titleColumn(render({ props: { title: 'gender.title' } }));

      expect(title?.textContent?.trim()).toBe('Geschlecht');
      expect(title?.classList).toContain('col-md-3');
    });

    it('should show the title untranslated when requested', () => {
      const title = titleColumn(render({ props: { title: 'gender.title', titleNoTranslate: true } }));

      expect(title?.textContent?.trim()).toBe('gender.title');
    });

    it('should apply a custom title class', () => {
      const title = titleColumn(render({ props: { title: 'gender.title', titleClass: 'col-md-4' } }));

      expect(title?.classList).toContain('col-md-4');
      expect(title?.classList).not.toContain('col-md-3');
    });

    it('should not render a title column without title', () => {
      expect(titleColumn(render())).toBeNull();
    });
  });

  describe('field column', () => {
    it('should use the default field class and an offset when there is no title', () => {
      const column = fieldColumn(render());

      expect(column.classList).toContain('col-md-9');
      expect(column.classList).toContain('offset-md-3');
    });

    it('should not offset the field next to a title', () => {
      expect(fieldColumn(render({ props: { title: 'gender.title' } })).classList).not.toContain('offset-md-3');
    });

    it('should apply a custom field class without offset', () => {
      const column = fieldColumn(render({ props: { fieldClass: 'col-12' } }));

      expect(column.classList).toContain('col-12');
      expect(column.classList).not.toContain('col-md-9');
      expect(column.classList).not.toContain('offset-md-3');
    });
  });

  describe('label', () => {
    it('should show the translated label linked to the field', () => {
      const element = render({ props: { label: 'gender.label', labelClass: 'fw-bold' } });

      const label = fieldColumn(element).querySelector('label');
      expect(label?.textContent?.trim()).toBe('weiblich');
      expect(label?.classList).toContain('fw-bold');
      expect(label?.getAttribute('for')).toBe(element.querySelector('input')?.id as string);
    });

    it('should show the label untranslated when requested', () => {
      const label = fieldColumn(render({ props: { label: 'gender.label', labelNoTranslate: true } })).querySelector(
        'label'
      );

      expect(label?.textContent?.trim()).toBe('gender.label');
    });

    it('should not render a label without label', () => {
      expect(fieldColumn(render()).querySelector('label')).toBeNull();
    });
  });

  it('should show the tooltip next to title and label', () => {
    const element = render({
      props: { title: 'gender.title', label: 'gender.label', tooltip: { link: '', text: 'gender.tooltip' } },
    });

    expect(element.querySelectorAll('app-field-tooltip').length).toBe(2);
  });

  it('should not show a tooltip without tooltip info', () => {
    expect(
      render({ props: { title: 'gender.title', label: 'gender.label' } }).querySelector('app-field-tooltip')
    ).toBeNull();
  });

  describe('validation', () => {
    it('should not show an error for an untouched invalid field', () => {
      const element = render({ props: { required: true } });

      expect(element.querySelector('app-validation-message')).toBeNull();
      expect(fieldColumn(element).classList).not.toContain('has-error');
    });

    it('should show the validation message of a touched invalid field', () => {
      const element = render({ props: { required: true } });

      fixture.componentInstance.form.get('gender')?.markAsTouched();
      fixture.detectChanges();

      expect(fieldColumn(element).classList).toContain('has-error');
      expect(element.querySelector('app-validation-message')?.textContent?.trim()).toBe('general.validation.required');
    });
  });

  it('should mark checkbox fields of type app-checkbox-field as form group', () => {
    expect(wrapper(render({ type: 'app-checkbox-field' })).classList).toContain('form-group');
    expect(wrapper(render()).classList).not.toContain('form-group');
  });
});
