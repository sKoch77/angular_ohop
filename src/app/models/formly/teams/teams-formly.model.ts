import { FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateService } from '@ngx-translate/core';
import { Team } from '../../teams/teams.model';

export class TeamModel {
  name: string;
  club: string;
  id?: string;
  registered: string;
  contact?: string;
  arrivalDistance?: number | null;
  homepage?: string;
  coefficient?: string;

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService: TranslateService;

  constructor(translateService: TranslateService) {
    this.#translateService = translateService;
    this.name = '';
    this.club = '';
    this.registered = 'false';
  }

  fullFillModel(team: Team): void {
    this.name = team.name;
    this.club = team.club;
    this.id = team.id;
    this.registered = team.registered;
    this.contact = team.contact;
    this.arrivalDistance = team.arrivalDistance;
    this.homepage = team.homepage;
    this.coefficient = team.coefficient != null ? team.coefficient.toString() : '';
  }

  getFormFields() {
    return <FormlyFieldConfig[]>[
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'name',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('general.name'),
              required: true,
              type: 'text',
              label: this.getTranslation('teams.name'),
            },
            validation: {
              messages: {
                required: this.getTranslation('teams.validation.name'),
              },
            },
          },
          {
            key: 'club',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('teams.club'),
              required: true,
              type: 'text',
              label: this.getTranslation('teams.clubname'),
            },
            validation: {
              messages: {
                required: this.getTranslation('teams.validation.club'),
              },
            },
          },
        ],
      },
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'contact',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('general.email'),
              type: 'email',
              label: this.getTranslation('teams.contact'),
            },
            validators: {
              email: {
                expression: (control: { value: string }) =>
                  !control.value || /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(control.value),
                message: this.getTranslation('general.form.validation.email.invalid'),
              },
            },
          },
          {
            key: 'homepage',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: 'https://example.com',
              type: 'text',
              label: this.getTranslation('teams.homepage'),
            },
            validators: {
              url: {
                expression: (control: { value: string }) =>
                  !control.value || /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w\-./?%&=]*)?$/.test(control.value),
                message: this.getTranslation('general.form.validation.url.invalid'),
              },
            },
          },
        ],
      },
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'coefficient',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('teams.coefficient'),
              type: 'text',
              label: this.getTranslation('teams.coefficient'),
            },
            validators: {
              decimal: {
                expression: (control: { value: string }) => !control.value || /^-?\d+([.,]\d+)?$/.test(control.value),
                message: this.getTranslation('general.form.validation.decimal.invalid'),
              },
            },
          },
          {
            key: 'arrivalDistance',
            type: 'input',
            className: 'col-md-6',
            props: {
              placeholder: this.getTranslation('teams.arrivaldistance'),
              type: 'number',
              label: this.getTranslation('teams.arrivaldistance'),
            },
          },
        ],
      },
    ];
  }

  getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }

  toTeam(): Team {
    return {
      name: this.name,
      club: this.club,
      id: this.id ? this.id : '',
      registered: this.registered,
      contact: this.contact ? this.contact : '',
      // cleared values are sent as null, otherwise they would be dropped from the PATCH body and not reset
      arrivalDistance: this.arrivalDistance ?? null,
      homepage: this.homepage ? this.homepage : '',
      coefficient: this.coefficient ? parseFloat(this.coefficient.replace(',', '.')) : null,
    };
  }
}
