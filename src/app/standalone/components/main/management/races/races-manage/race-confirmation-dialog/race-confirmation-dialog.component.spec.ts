import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { RaceConfirmationDialogComponent } from './race-confirmation-dialog.component';

interface RaceFormValues {
  day: string;
  location: string;
  year: string;
  distance: number | null;
  description_de: string;
  description_en: string;
  createArticle: boolean;
  sendAnnouncementEmail: boolean;
}

describe('RaceConfirmationDialogComponent', () => {
  const values: RaceFormValues = {
    day: '16.05.',
    location: 'SEZ Kloster',
    year: '2026',
    distance: 7,
    description_de: 'Das Rennen',
    description_en: 'The race',
    createArticle: false,
    sendAnnouncementEmail: false,
  };

  let fixture: ComponentFixture<RaceConfirmationDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [RaceConfirmationDialogComponent],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'races.management.create.modal.description': 'Rennen {{year}} anlegen?',
      'races.management.update.modal.description': 'Rennen {{year}} ändern?',
      'races.management.publish.modal.description': 'Rennen {{year}} veröffentlichen?',
      'general.form.invalid': '{{label}} ist ungültig',
      'races.create.day.label': 'Tag',
      'races.create.location.label': 'Ort',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(RaceConfirmationDialogComponent);
  });

  function createForm(overrides: Partial<RaceFormValues> = {}): FormGroup {
    const formValues = { ...values, ...overrides };
    return new FormGroup({
      day: new FormControl(formValues.day, Validators.required),
      location: new FormControl(formValues.location, Validators.required),
      year: new FormControl(formValues.year),
      distance: new FormControl(formValues.distance),
      description_de: new FormControl(formValues.description_de),
      description_en: new FormControl(formValues.description_en),
      createArticle: new FormControl(formValues.createArticle),
      sendAnnouncementEmail: new FormControl(formValues.sendAnnouncementEmail),
    });
  }

  function render(formGroup: FormGroup, mode?: 'create' | 'update' | 'publish'): HTMLElement {
    fixture.componentRef.setInput('formGroup', formGroup);
    if (mode) {
      fixture.componentRef.setInput('mode', mode);
    }
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function entries(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('li')).map(entry => entry.textContent?.trim() ?? '');
  }

  describe('question', () => {
    it('should ask to create the race by default', () => {
      const element = render(createForm());

      expect(element.querySelector('.question')?.textContent).toBe('Rennen 2026 anlegen?');
      expect(element.querySelector('h4')?.textContent).toBe('races.management.form.general.subtitle:');
    });

    it('should ask to update the race in update mode', () => {
      expect(render(createForm(), 'update').querySelector('.question')?.textContent).toBe('Rennen 2026 ändern?');
    });

    it('should ask to publish the race in publish mode', () => {
      expect(render(createForm(), 'publish').querySelector('.question')?.textContent).toBe(
        'Rennen 2026 veröffentlichen?'
      );
    });

    it('should not ask anything for an invalid form', () => {
      const element = render(createForm({ day: '' }));

      expect(element.querySelector('.question')).toBeNull();
      expect(element.querySelector('h4')).toBeNull();
    });
  });

  describe('summary', () => {
    it('should list all entered values', () => {
      expect(entries(render(createForm()))).toEqual([
        'Tag:16.05.',
        'Ort:SEZ Kloster',
        'races.create.year.label:2026',
        'races.create.description-de.label:Das Rennen',
        'races.create.description-en.label:The race',
        'races.create.distance.label:7',
      ]);
    });

    it('should list the selected processing options', () => {
      const element = render(createForm({ createArticle: true, sendAnnouncementEmail: true }));

      expect(entries(element)).toContain('races.create.article.label:true');
      expect(entries(element)).toContain('races.create.announcement-email.label:true');
    });

    it('should omit optional values that are empty', () => {
      const element = render(createForm({ year: '', distance: null, description_de: '', description_en: '' }));

      expect(entries(element)).toEqual(['Tag:16.05.', 'Ort:SEZ Kloster']);
    });

    it('should highlight invalid required values', () => {
      const element = render(createForm({ day: '', location: '' }));

      const invalidEntries = Array.from(element.querySelectorAll('li.text-danger')).map(entry => entry.textContent);
      expect(invalidEntries).toEqual(['Tag ist ungültig', 'Ort ist ungültig']);
    });
  });
});
