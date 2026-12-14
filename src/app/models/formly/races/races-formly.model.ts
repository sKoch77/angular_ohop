import { TranslateService } from '@ngx-translate/core';
import { RaceObject } from '../../races/races.interface';

export class RacesModel {
  year!: string;
  location: string = 'SEZ Kloster';
  day!: string;
  distance!: number;
  description_de!: string;
  description_en!: string;
  id!: string;
  status!: 'NEW' | 'READY_TO_START' | 'READY_TO_PUBLISH' | 'FINISHED';
  createArticle: boolean = false;
  sendAnnouncementEmail: boolean = false;

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService: TranslateService;

  constructor(translateService: TranslateService) {
    this.#translateService = translateService;
  }

  fullFillModel(race: RaceObject): void {
    this.year = race.year.toString();
    this.day = race.day ? race.day : '';
    this.distance = race.distance ? race.distance : 0;
    this.description_de = race.description_de ? race.description_de : '';
    this.description_en = race.description_en ? race.description_en : '';
    this.id = race.id ? race.id : '';
    this.location = race.location ? race.location : 'SEZ Kloster';
    this.status = race.status;
  }

  getPreparingFormFields() {
    return [
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            className: 'section-label',
            template: '<div><strong>' + this.getTranslation('races.create.processing.headline') + ':</strong></div>',
          },
          {
            key: 'createArticle',
            type: 'checkbox',
            className: 'col-md-4',
            props: {
              label: this.getTranslation('races.create.article.label'),
            },
          },
          {
            key: 'sendAnnouncementEmail',
            type: 'checkbox',
            className: 'col-md-4',
            props: {
              label: this.getTranslation('races.create.announcement-email.label'),
            },
          },
          {
            className: 'section-label',
            template: '<hr /><div><strong>' + this.getTranslation('races.create.general.headline') + ':</strong></div>',
          },
        ],
      },
    ];
  }

  getMainFormFields() {
    return [
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'day',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('races.create.day.placeholder'),
              type: 'text',
              required: true,
              label: this.getTranslation('races.create.day.label'),
            },
            validators: {
              dateFormat: {
                expression: (control: { value: string }) => !control.value || /^\d{2}\.\d{2}\.$/.test(control.value),
                message: this.getTranslation('races.create.validation.day.format'),
              },
            },
            validation: {
              messages: {
                required: this.getTranslation('races.create.validation.day.required'),
              },
            },
          },
          {
            key: 'year',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('races.create.year.placeholder'),
              type: 'number',
              label: this.getTranslation('races.create.year.label'),
            },
          },
        ],
      },
      {
        key: 'description_de',
        type: 'textarea',
        className: 'col-12',
        props: {
          label: this.getTranslation('races.create.description-de.label'),
          placeholder: this.getTranslation('races.create.description-de.placeholder'),
          rows: 5,
        },
      },
      {
        key: 'description_en',
        type: 'textarea',
        className: 'col-12',
        props: {
          label: this.getTranslation('races.create.description-en.label'),
          placeholder: this.getTranslation('races.create.description-en.placeholder'),
          rows: 5,
        },
      },
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'location',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('races.create.location.placeholder'),
              type: 'text',
              required: true,
              label: this.getTranslation('races.create.location.label'),
            },
            validation: {
              messages: {
                required: this.getTranslation('races.create.validation.location.required'),
              },
            },
          },
          {
            key: 'distance',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('races.create.distance.placeholder'),
              type: 'number',
              label: this.getTranslation('races.create.distance.label'),
            },
          },
        ],
      },
    ];
  }

  getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }

  toRace(): RaceObject {
    return {
      description_de: this.description_de,
      description_en: this.description_en,
      year: this.year ? parseInt(this.year, 10) : new Date().getFullYear(),
      distance: this.distance,
      id: this.id,
      day: this.day,
      location: this.location,
      status: this.status,
    };
  }
}
