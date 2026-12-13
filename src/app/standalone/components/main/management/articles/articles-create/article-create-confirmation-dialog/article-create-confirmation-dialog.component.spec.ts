import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { ArticleCreateConfirmationDialogComponent } from './article-create-confirmation-dialog.component';

describe('ArticleCreateConfirmationDialogComponent', () => {
  let fixture: ComponentFixture<ArticleCreateConfirmationDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [ArticleCreateConfirmationDialogComponent],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'general.form.invalid': '{{label}} ist ungültig',
      'articles.create.headline-de.label': 'Überschrift (DE)',
      'articles.create.description-en.label': 'Beschreibung (EN)',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(ArticleCreateConfirmationDialogComponent);
  });

  const validValues = {
    headline_de: 'Neues Rennen',
    headline_en: 'New race',
    description_de: 'Bald geht es los',
    description_en: 'Starting soon',
  };

  function articleForm(values: Partial<Record<string, string>> = {}): FormGroup {
    const required = (key: string): FormControl => new FormControl(values[key] ?? '', Validators.required);
    return new FormGroup({
      headline_de: required('headline_de'),
      headline_en: required('headline_en'),
      description_de: required('description_de'),
      description_en: required('description_en'),
      image_url: new FormControl(values['image_url'] ?? ''),
    });
  }

  function render(formGroup: FormGroup): HTMLElement {
    fixture.componentRef.setInput('formGroup', formGroup);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function entries(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('li')).map(item => item.textContent?.trim() ?? '');
  }

  it('should ask for the creation and list the entered values for a valid form', () => {
    const element = render(articleForm(validValues));

    expect(element.querySelector('p')?.textContent).toBe('articles.create.confirmation.question');
    expect(element.querySelector('h4')?.textContent).toBe('general.form.data:');
    expect(entries(element)).toEqual([
      'Überschrift (DE):Neues Rennen',
      'articles.create.headline-en.label:New race',
      'articles.create.description-de.label:Bald geht es los',
      'Beschreibung (EN):Starting soon',
    ]);
  });

  it('should list the optional image when it is selected', () => {
    const element = render(articleForm({ ...validValues, image_url: 'start.jpg' }));

    expect(entries(element)).toContain('articles.create.image-url.label:start.jpg');
  });

  it('should mark invalid fields and hide the question for an invalid form', () => {
    const element = render(articleForm({ ...validValues, headline_de: '', description_en: '' }));

    const errors = Array.from(element.querySelectorAll('li.text-danger')).map(item => item.textContent);
    expect(errors).toEqual(['Überschrift (DE) ist ungültig', 'Beschreibung (EN) ist ungültig']);
    expect(element.querySelector('p')).toBeNull();
    expect(entries(element)).toContain('articles.create.headline-en.label:New race');
  });
});
