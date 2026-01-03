import { FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateService } from '@ngx-translate/core';
import { Team } from '../../teams/teams.model';

export class TeamModel {
  name: string;
  club: string;
  id?: string;
  registered: string;
  contact?: string;
  arrivalDistance?: number;
  homepage?: string;
  coefficient?: string;

  constructor(private translateService: TranslateService) {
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
    this.coefficient = team.coefficient ? team.coefficient.toString() : '';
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
              type: 'string',
              label: this.getTranslation('teams.coefficient'),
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
    return this.translateService.instant(key);
  }

  toTeam(): Team {
    return {
      name: this.name,
      club: this.club,
      id: this.id ? this.id : '',
      registered: this.registered,
      contact: this.contact ? this.contact : '',
      arrivalDistance: this.arrivalDistance,
      homepage: this.homepage ? this.homepage : '',
      coefficient: this.coefficient ? parseFloat(this.coefficient) : undefined,
    };
  }
}
