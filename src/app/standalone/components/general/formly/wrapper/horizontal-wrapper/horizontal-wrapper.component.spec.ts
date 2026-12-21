import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FieldType, FieldTypeConfig, FormlyFieldConfig, FormlyModule, provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { HorizontalWrapperComponent } from './horizontal-wrapper.component';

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
  form = new FormGroup({});
  model = {};
  fields: FormlyFieldConfig[] = [];
}

describe('HorizontalWrapperComponent', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideTranslateService(),
        provideFormlyCore({
          types: [{ name: 'test-input', component: TestInputTypeComponent }],
          wrappers: [{ name: 'form-field-horizontal', component: HorizontalWrapperComponent }],
        }),
      ],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', { 'member.first-name.label': 'Vorname:' });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(HostComponent);
  });

  function render(props: FormlyFieldConfig['props'] = {}): HTMLElement {
    fixture.componentInstance.fields = [
      { key: 'firstName', type: 'test-input', wrappers: ['form-field-horizontal'], props },
    ];
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('app-horizontal-wrapper > .form-group');
  }

  function childOrder(wrapper: HTMLElement): string[] {
    return Array.from(wrapper.children).map(child => child.tagName.toLowerCase());
  }

  it('should render the wrapped field in the default field column', () => {
    const fieldColumn = render().querySelector('div');

    expect(fieldColumn?.classList).toContain('col-md-9');
    expect(fieldColumn?.querySelector('input.test-input')).not.toBeNull();
  });

  it('UC-004 A3 BR-002: should receive Formly props through the inherited field input', () => {
    const wrapper = render({ label: 'member.first-name.label', labelPosition: 'before', fieldClass: 'col-md-6' });

    expect(wrapper.querySelector('label')?.textContent?.trim()).toBe('Vorname:');
    expect(wrapper.querySelector('div')?.classList).toContain('col-md-6');
  });

  it('should apply a custom field class', () => {
    const fieldColumn = render({ fieldClass: 'col-md-6' }).querySelector('div');

    expect(fieldColumn?.classList).toContain('col-md-6');
    expect(fieldColumn?.classList).not.toContain('col-md-9');
  });

  it('should show the translated label before the field', () => {
    const wrapper = render({ label: 'member.first-name.label', labelPosition: 'before' });

    expect(childOrder(wrapper)).toEqual(['label', 'div']);
    expect(wrapper.querySelector('label')?.textContent?.trim()).toBe('Vorname:');
  });

  it('should show the label after the field', () => {
    expect(childOrder(render({ label: 'member.first-name.label', labelPosition: 'after' }))).toEqual(['div', 'label']);
  });

  it('should hide the label when requested', () => {
    expect(render({ label: 'member.first-name.label', labelPosition: 'hidden' }).querySelector('label')).toBeNull();
  });

  it('should not show a label without explicit label position', () => {
    expect(render({ label: 'member.first-name.label' }).querySelector('label')).toBeNull();
  });

  it('should link the label to the field and use the default label class', () => {
    const wrapper = render({ label: 'member.first-name.label', labelPosition: 'before' });

    const label = wrapper.querySelector('label');
    expect(label?.getAttribute('for')).toBe(wrapper.querySelector('input')?.id as string);
    expect(label?.classList).toContain('col-md-3');
  });

  it('should apply a custom label class', () => {
    const label = render({
      label: 'member.first-name.label',
      labelPosition: 'before',
      labelClass: 'col-md-2',
    }).querySelector('label');

    expect(label?.classList).toContain('col-md-2');
    expect(label?.classList).not.toContain('col-md-3');
  });

  it('should mark required fields', () => {
    const wrapper = render({ label: 'member.first-name.label', labelPosition: 'before', required: true });

    expect(wrapper.querySelector('label .required')?.textContent).toBe('*');
  });

  it('should not mark optional fields', () => {
    expect(render({ label: 'member.first-name.label', labelPosition: 'before' }).querySelector('.required')).toBeNull();
  });
});
