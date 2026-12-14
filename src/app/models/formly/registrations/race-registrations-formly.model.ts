import { FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateService } from '@ngx-translate/core';
import { RaceRegistration, RaceRegistrationStatus } from '../../race-registrations/race-registrations.model';
import { Team } from '../../teams/teams.model';
import { MemberFormModel, MembersFormlyModel, toMembers } from './members-formly.model';

export class RaceRegistrationsFormlyModel {
  team_name!: string;
  team_leader!: string;
  members: MemberFormModel[] = [];
  contact!: string;
  useExistingTeam: boolean = false;
  id: string = '';
  acceptTerms: boolean = false;
  allowContact: boolean = false;
  teams: Team[] = [];

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService: TranslateService;

  constructor(translateService: TranslateService) {
    this.#translateService = translateService;
  }

  fullFillModel(teams: Team[]): void {
    this.teams = teams;
  }

  getTeamContact(teamId: string): string {
    const team = this.teams.find(t => t.id === teamId);
    return team?.contact || '';
  }

  getFormFields(registrationOnly: boolean = false): FormlyFieldConfig[] {
    return registrationOnly
      ? this.getRaceRegistrationFormFields()
      : [
          ...this.getRaceRegistrationFormFields(),
          {
            fieldGroupClassName: 'row px-4',
            fieldGroup: [
              {
                template:
                  '<div class="subheader-title mt-3"><div class="prefix"></div><div class="subheader-text">' +
                  this.getTranslation('race.registration.form.member.section.label') +
                  '</div></div>',
              },
              ...Array(22)
                .fill(0)
                .map((_, index) => ({
                  key: `members[${index}]`,
                  props: {
                    required: false,
                  },
                  ...new MembersFormlyModel(this.#translateService).getMembersFormFields(index),
                })),
            ],
          },
        ];
  }

  getRaceRegistrationFormFields(): FormlyFieldConfig[] {
    return [
      {
        fieldGroupClassName: 'race-registration-form',
        fieldGroup: [
          {
            key: 'team_name',
            type: 'input',
            props: {
              label: this.getTranslation('race.registration.form.team-name.label'),
              placeholder: this.getTranslation('race.registration.form.team-name.placeholder'),
              required: true,
            },
          },
        ],
      },
      {
        fieldGroupClassName: 'row race-registration-form',
        fieldGroup: [
          {
            key: 'team_leader',
            type: 'input',
            className: 'col-md-6',
            props: {
              label: this.getTranslation('race.registration.form.team-leader.label'),
              placeholder: this.getTranslation('race.registration.form.team-leader.placeholder'),
              required: true,
            },
          },
          {
            key: 'contact',
            type: 'input',
            className: 'col-md-6',
            props: {
              label: this.getTranslation('race.registration.form.contact.label'),
              placeholder: this.getTranslation('race.registration.form.contact.placeholder'),
              required: true,
            },
            expressions: {
              defaultValue: 'model.useExistingTeam && model.id ? this.getTeamContact(model.id) : model.contact',
            },
          },
        ],
      },
      {
        fieldGroupClassName: 'row race-registration-form',
        fieldGroup: [
          {
            key: 'acceptTerms',
            type: 'checkbox',
            className: 'col-md-6',
            props: {
              label: this.getTranslation('race.registration.form.accept-terms.label'),
              description: this.getTranslation('race.registration.form.accept-terms.description'),
              pattern: 'true',
              required: true,
            },
            validation: {
              messages: {
                pattern: this.getTranslation('race.registration.form.accept-terms.validation-message'),
              },
            },
          },
          {
            key: 'allowContact',
            type: 'checkbox',
            className: 'col-md-6',
            props: {
              label: this.getTranslation('race.registration.form.accept-contact.label'),
              description: this.getTranslation('race.registration.form.accept-contact.description'),
            },
          },
        ],
      },
    ];
  }

  getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }

  toRaceRegistration(status: RaceRegistrationStatus = 'NEW'): RaceRegistration {
    return {
      teamName: this.team_name,
      teamLeader: this.team_leader,
      contact: this.contact,
      members: toMembers(this.members),
      status,
      allowContact: this.allowContact,
    };
  }
}
