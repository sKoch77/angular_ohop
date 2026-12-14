import { TranslateService } from '@ngx-translate/core';
import { Accommodations } from '../../accommodations/accommodations.model';

export class AccommodationFormlyModel {
  id!: string;
  name!: string;
  phone?: string;
  homepage!: string;
  distanceToLocation!: number;
  guestsNumber!: number;
  description_en!: string;
  description_de!: string;
  image_url!: string;
  addressLine!: string;
  firstName!: string;
  lastName!: string;
  postalCode!: string;
  city!: string;
  image_url_options!: Array<{ label: string; value: string }>;

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService: TranslateService;

  constructor(translateService: TranslateService) {
    this.#translateService = translateService;
  }

  fullFillModel(imageNameList: Array<string>, accommodation?: Accommodations): void {
    this.id = accommodation?.id ? accommodation.id : '';
    this.name = accommodation?.name ? accommodation.name : '';
    this.phone = accommodation?.phone ? accommodation.phone : '';
    this.description_de = accommodation?.description_de ? accommodation.description_de : '';
    this.description_en = accommodation?.description_en ? accommodation.description_en : '';
    this.image_url = accommodation?.image_url ? accommodation.image_url : '';
    this.guestsNumber = accommodation?.guestsNumber ? accommodation.guestsNumber : 0;
    this.distanceToLocation = accommodation?.distanceToLocation ? accommodation.distanceToLocation : 0;
    this.homepage = accommodation?.homepage ? accommodation.homepage : '';
    this.addressLine = accommodation?.address?.addressLine ? accommodation.address.addressLine : '';
    this.postalCode = accommodation?.address?.postalCode ? accommodation.address.postalCode : '';
    this.city = accommodation?.address?.city ? accommodation.address.city : '';
    this.firstName = accommodation?.address?.firstName ? accommodation.address.firstName : '';
    this.lastName = accommodation?.address?.lastName ? accommodation.address.lastName : '';
    this.image_url_options = imageNameList.map(imageName => ({
      label: imageName,
      value: imageName,
    }));
    if (this.image_url && !imageNameList.includes(this.image_url)) {
      this.image_url_options.unshift({ label: this.image_url, value: this.image_url });
    }
  }

  getFormFields() {
    return [
      {
        className: 'section-label',
        template:
          '<div><strong>' + this.getTranslation('accommodations.management.form.general.subtitle') + ':</strong></div>',
      },
      {
        key: 'name',
        type: 'input',
        props: {
          placeholder: this.getTranslation('accommodations.create.name.placeholder'),
          required: true,
          type: 'text',
          label: this.getTranslation('accommodations.create.name.label'),
        },
        validation: {
          messages: {
            required: this.getTranslation('accommodations.management.form.validation.name'),
          },
        },
      },
      {
        key: 'description_de',
        type: 'textarea',
        className: 'col-12',
        props: {
          label: this.getTranslation('accommodations.create.description-de.label'),
          placeholder: this.getTranslation('accommodations.create.description-de.placeholder'),
          required: true,
          rows: 5,
        },
        validation: {
          messages: {
            required: this.getTranslation('accommodations.management.form.validation.description_de'),
          },
        },
      },
      {
        key: 'description_en',
        type: 'textarea',
        className: 'col-12',
        props: {
          label: this.getTranslation('accommodations.create.description-en.label'),
          placeholder: this.getTranslation('accommodations.create.description-en.placeholder'),
          required: true,
          rows: 5,
        },
        validation: {
          messages: {
            required: this.getTranslation('accommodations.management.form.validation.description_en'),
          },
        },
      },
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'distanceToLocation',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('accommodations.create.distance.placeholder'),
              type: 'number',
              required: true,
              label: this.getTranslation('accommodations.create.distance.label'),
            },
            validation: {
              messages: {
                required: this.getTranslation('accommodations.management.form.validation.distanceToLocation'),
              },
            },
          },
          {
            key: 'guestsNumber',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('accommodations.create.guests-number.placeholder'),
              type: 'number',
              required: true,
              label: this.getTranslation('accommodations.create.guests-number.label'),
            },
            validation: {
              messages: {
                required: this.getTranslation('accommodations.management.form.validation.guestsNumber'),
              },
            },
          },
        ],
      },
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'image_url',
            type: 'select',
            className: 'col-12',
            props: {
              label: this.getTranslation('accommodations.create.image.label'),
              placeholder: this.getTranslation('accommodations.create.image.placeholder'),
              options: this.image_url_options,
              style: { 'z-index': '1051 !important' },
            },
          },
          {
            key: 'phone',
            type: 'input',
            className: 'col-md-6',
            props: {
              label: this.getTranslation('accommodations.create.phone.label'),
              placeholder: this.getTranslation('accommodations.create.phone.placeholder'),
              type: 'text',
            },
          },
          {
            key: 'homepage',
            type: 'input',
            className: 'col-md-6',
            props: {
              label: this.getTranslation('accommodations.create.homepage.label'),
              placeholder: this.getTranslation('accommodations.create.homepage.placeholder'),
              type: 'text',
              required: true,
            },
            validation: {
              messages: {
                required: this.getTranslation('accommodations.management.form.validation.homepage'),
              },
            },
          },
        ],
      },
      {
        className: 'section-label',
        template: '<hr /><div><strong>' + this.getTranslation('general.address') + ':</strong></div>',
      },
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'firstName',
            type: 'input',
            className: 'col-md-6',
            props: {
              label: this.getTranslation('accommodations.create.first-name.label'),
              placeholder: this.getTranslation('accommodations.create.first-name.placeholder'),
              type: 'text',
            },
          },
          {
            key: 'lastName',
            type: 'input',
            className: 'col-md-6',
            props: {
              label: this.getTranslation('accommodations.create.last-name.label'),
              placeholder: this.getTranslation('accommodations.create.last-name.placeholder'),
              type: 'text',
            },
          },
        ],
      },
      {
        key: 'addressLine',
        type: 'input',
        props: {
          label: this.getTranslation('accommodations.create.address-line.label'),
          placeholder: this.getTranslation('accommodations.create.address-line.placeholder'),
          type: 'text',
          required: true,
        },
        validation: {
          messages: {
            required: this.getTranslation('accommodations.management.form.validation.addressLine'),
          },
        },
      },
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'postalCode',
            type: 'input',
            className: 'col-md-6',
            props: {
              label: this.getTranslation('accommodations.create.postal-code.label'),
              placeholder: this.getTranslation('accommodations.create.postal-code.placeholder'),
              type: 'text',
              required: true,
              validation: {
                messages: {
                  required: this.getTranslation('accommodations.management.form.validation.postalCode'),
                },
              },
            },
          },
          {
            key: 'city',
            type: 'input',
            className: 'col-md-6',
            props: {
              label: this.getTranslation('accommodations.create.city.label'),
              placeholder: this.getTranslation('accommodations.create.city.placeholder'),
              type: 'text',
              required: true,
            },
            validation: {
              messages: {
                required: this.getTranslation('accommodations.management.form.validation.city'),
              },
            },
          },
        ],
      },
    ];
  }

  getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }

  toAccommodation(): Partial<Accommodations> {
    return {
      id: this.id,
      name: this.name,
      description_de: this.description_de,
      description_en: this.description_en,
      image_url: this.image_url,
      phone: this.phone,
      guestsNumber: this.guestsNumber,
      distanceToLocation: this.distanceToLocation,
      homepage: this.homepage,
      address: {
        addressLine: this.addressLine,
        firstName: this.firstName,
        lastName: this.lastName,
        postalCode: this.postalCode,
        city: this.city,
      },
    };
  }
}
