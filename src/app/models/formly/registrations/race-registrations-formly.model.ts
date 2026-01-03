import { TranslateService } from '@ngx-translate/core';
import { Member, RaceRegistration, RaceRegistrationStatus } from '../../race-registrations/race-registrations.model';
import { MembersFormlyModel } from './members-formly.model';
import { Team } from '../../teams/teams.model';

export class RaceRegistrationsFormlyModel {
  team_name!: string;
  team_leader!: string;
  members: Member[] = [];
  contact!: string;
  useExistingTeam: boolean = false;
  id: string = '';
  acceptTerms: boolean = false;
  allowContact: boolean = false;
  infoBox: string;
  teams: Team[] = [];

  constructor(private translateService: TranslateService) {
    this.infoBox =
      '<div class="info-block"><i class="info-label">' +
      this.getTranslation('info.box.label') +
      ':</i><div>' +
      this.getTranslation('race.registration.form.member.info-box') +
      '</div></div>';
  }

  fullFillModel(teams: Team[]): void {
    this.teams = teams;
  }

  getTeamContact(teamId: string): string {
    const team = this.teams.find(t => t.id === teamId);
    return team?.contact || '';
  }

  getFormFields() {
    return [
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'team_name',
            type: 'input',
            className: 'col-md-12',
            props: {
              label: this.getTranslation('race.registration.form.team-name.label'),
              placeholder: this.getTranslation('race.registration.form.team-name.placeholder'),
              required: true,
            },
          },
        ],
      },
      {
        fieldGroupClassName: 'row',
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
        fieldGroupClassName: 'row',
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
      {
        fieldGroupClassName: 'row px-4',
        fieldGroup: [
          {
            className: 'section-label',
            template:
              '<hr class="color-corporate-blue"/><div class="mb-2"><h4 class="main-content-heading">' +
              this.getTranslation('race.registration.form.member.label') +
              '</h4><p>' +
              this.getTranslation('race.registration.form.member.description') +
              '</p>' +
              this.infoBox +
              '<p class="required-fields-note">' +
              this.getTranslation('race.registration.form.required-fields.note') +
              '</p></div>',
          },
          ...Array(22)
            .fill(0)
            .map((_, index) => ({
              key: `members[${index}]`,
              props: {
                required: false,
              },
              ...new MembersFormlyModel(this.translateService).getMembersFormFields(index),
            })),
        ],
      },
    ];
  }

  getTranslation(key: string): string {
    return this.translateService.instant(key);
  }

  toRaceRegistration(status: RaceRegistrationStatus = 'NEW'): RaceRegistration {
    return {
      teamName: this.team_name,
      teamLeader: this.team_leader,
      contact: this.contact,
      members: this.members,
      status,
      allowContact: this.allowContact,
    };
  }
}
