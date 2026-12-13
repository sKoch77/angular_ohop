import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { AccommodationsConfirmationDialogComponent } from './accommodations-confirmation-dialog.component';

describe('AccommodationsConfirmationDialogComponent', () => {
  let fixture: ComponentFixture<AccommodationsConfirmationDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideTranslateService()],
      imports: [AccommodationsConfirmationDialogComponent],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de_DE', {
      'accommodations.management.create.modal.description': 'Unterkunft {{name}} anlegen?',
      'accommodations.management.update.modal.description': 'Unterkunft {{name}} aktualisieren?',
      'accommodations.management.form.invalid': '{{label}} ist ungültig',
      'accommodations.create.name.label': 'Name',
      'accommodations.create.city.label': 'Ort',
      'accommodations.create.phone.label': 'Telefon',
    });
    translateService.use('de_DE');

    fixture = TestBed.createComponent(AccommodationsConfirmationDialogComponent);
  });

  function accommodationForm(values: Partial<Record<string, string | number>> = {}): FormGroup {
    const required = (key: string): FormControl => new FormControl(values[key] ?? '', Validators.required);
    const optional = (key: string): FormControl => new FormControl(values[key] ?? '');
    return new FormGroup({
      name: required('name'),
      description_de: required('description_de'),
      description_en: required('description_en'),
      homepage: required('homepage'),
      distanceToLocation: required('distanceToLocation'),
      guestsNumber: required('guestsNumber'),
      addressLine: required('addressLine'),
      postalCode: required('postalCode'),
      city: required('city'),
      image_url: optional('image_url'),
      phone: optional('phone'),
      firstName: optional('firstName'),
      lastName: optional('lastName'),
    });
  }

  const validValues = {
    name: 'Hotel am See',
    description_de: 'Direkt am Wasser',
    description_en: 'Right at the water',
    homepage: 'https://hotel.example',
    distanceToLocation: 2,
    guestsNumber: 40,
    addressLine: 'Seestraße 1',
    postalCode: '12345',
    city: 'Seestadt',
  };

  function render(formGroup: FormGroup, creationMode?: boolean): HTMLElement {
    fixture.componentRef.setInput('formGroup', formGroup);
    if (creationMode !== undefined) {
      fixture.componentRef.setInput('creationMode', creationMode);
    }
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function entries(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('li')).map(item => item.textContent?.trim() ?? '');
  }

  it('should ask for the creation of the accommodation by default', () => {
    const element = render(accommodationForm(validValues));

    expect(element.querySelector('p')?.textContent).toBe('Unterkunft Hotel am See anlegen?');
    expect(element.querySelector('h4')?.textContent).toBe('general.form.data:');
  });

  it('should ask for the update of the accommodation when not in creation mode', () => {
    expect(render(accommodationForm(validValues), false).querySelector('p')?.textContent).toBe(
      'Unterkunft Hotel am See aktualisieren?'
    );
  });

  it('should list all entered values with their labels', () => {
    const element = render(accommodationForm(validValues));

    expect(entries(element)).toEqual([
      'Name:Hotel am See',
      'accommodations.create.description-de.label:Direkt am Wasser',
      'accommodations.create.description-en.label:Right at the water',
      'accommodations.create.homepage.label:https://hotel.example',
      'accommodations.create.distance.label:2',
      'accommodations.create.guests-number.label:40',
      'accommodations.create.address-line.label:Seestraße 1',
      'accommodations.create.postal-code.label:12345',
      'Ort:Seestadt',
    ]);
  });

  it('should additionally list the optional values when they are set', () => {
    const element = render(
      accommodationForm({ ...validValues, image_url: 'hotel.jpg', phone: '0123', firstName: 'Max', lastName: 'Muster' })
    );

    expect(entries(element).slice(-4)).toEqual([
      'accommodations.create.image.label:hotel.jpg',
      'Telefon:0123',
      'accommodations.create.first-name.label:Max',
      'accommodations.create.last-name.label:Muster',
    ]);
  });

  it('should mark invalid fields and hide the question for an invalid form', () => {
    const element = render(accommodationForm({ ...validValues, name: '', city: '' }));

    const errors = Array.from(element.querySelectorAll('li.text-danger')).map(item => item.textContent);
    expect(errors).toEqual(['Name ist ungültig', 'Ort ist ungültig']);
    expect(element.querySelector('p')).toBeNull();
    expect(element.querySelector('h4')).toBeNull();
  });

  it('should list nothing for a form without the accommodation fields', () => {
    expect(entries(render(new FormGroup({})))).toEqual([]);
  });
});
