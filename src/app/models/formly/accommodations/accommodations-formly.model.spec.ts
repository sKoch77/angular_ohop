import { importProvidersFrom } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { FormlyFieldConfig, FormlyFormBuilder, provideFormlyCore } from '@ngx-formly/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Accommodations } from '../../accommodations/accommodations.model';
import { AccommodationFormlyModel } from './accommodations-formly.model';

describe('AccommodationFormlyModel', () => {
  const accommodation: Accommodations = {
    id: 'acc-1',
    name: 'Hotel am See',
    phone: '0123',
    homepage: 'https://hotel.example',
    distanceToLocation: 2,
    guestsNumber: 40,
    description_en: 'Right at the water',
    description_de: 'Direkt am Wasser',
    image_url: 'old-hotel.jpg',
    address: {
      addressLine: 'Seestraße 1',
      postalCode: '12345',
      city: 'Seestadt',
      firstName: 'Max',
      lastName: 'Muster',
    },
  };

  let model: AccommodationFormlyModel;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [provideFormlyCore(), importProvidersFrom(FormlyBootstrapModule)],
    });
    model = new AccommodationFormlyModel(TestBed.inject(TranslateService));
  });

  function buildForm(): FormGroup {
    const form = new FormGroup({});
    const fields: Array<FormlyFieldConfig> = model.getFormFields();
    TestBed.inject(FormlyFormBuilder).build({ form, fieldGroup: fields, model, options: {} });
    return form;
  }

  it('should not preset the image with a placeholder value when no image is set', () => {
    const form = buildForm();

    expect(form.get('image_url')?.value).toBeUndefined();
    expect(model.image_url).toBeUndefined();
  });

  it('should populate the image field with the image of the accommodation', () => {
    model.fullFillModel(['hotel.jpg'], accommodation);

    const form = buildForm();

    expect(form.get('image_url')?.value).toBe('old-hotel.jpg');
    expect(model.image_url_options).toEqual([
      { label: 'old-hotel.jpg', value: 'old-hotel.jpg' },
      { label: 'hotel.jpg', value: 'hotel.jpg' },
    ]);
  });
});
