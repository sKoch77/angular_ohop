import { TranslateService } from '@ngx-translate/core';

import { Member } from '../../race-registrations/race-registrations.model';
import { MembersFormlyModel } from './members-formly.model';

export class RegistrationsFormlyModel {
  team_name!: string;
  team_leader!: string;
  members: Member[] = [];
  contact!: string;
  useContactForTeam: boolean = false;
  id: string = '';
  acceptTerms: boolean = false;
  allowContact: boolean = false;

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService: TranslateService;

  constructor(translateService: TranslateService) {
    this.#translateService = translateService;
  }

  getMembersFormFields() {
    return {
      fieldGroupClassName: 'row',
      fieldGroup: [
        {
          key: `firstName`,
          type: 'input',
          className: 'col-md-4',
          props: {
            placeholder: this.getTranslation('race.registration.form.first-name.placeholder'),
            type: 'text',
            label: this.getTranslation('race.registration.form.first-name.label'),
          },
        },
        {
          key: `lastName`,
          type: 'input',
          className: 'col-md-4',
          props: {
            placeholder: this.getTranslation('race.registration.form.last-name.placeholder'),
            type: 'text',
            label: this.getTranslation('race.registration.form.last-name.label'),
          },
        },
        {
          key: `gender`,
          type: 'select',
          className: 'col-md-2',
          props: {
            label: this.getTranslation('race.registration.form.gender.label'),
            placeholder: this.getTranslation('race.registration.form.gender.placeholder'),
            options: [
              { value: 'MALE', label: this.getTranslation('race.registration.form.gender.option.male') },
              { value: 'FEMALE', label: this.getTranslation('race.registration.form.gender.option.female') },
              { value: 'DIVERSE', label: this.getTranslation('race.registration.form.gender.option.diverse') },
            ],
          },
        },
        {
          key: `age`,
          type: 'select',
          className: 'col-md-2',
          props: {
            label: this.getTranslation('race.registration.form.age.label'),
            placeholder: this.getTranslation('race.registration.form.age.placeholder'),
            options: [
              { value: '20', label: 'U 20' },
              { value: '30', label: 'U 30' },
              { value: '40', label: 'U 40' },
              { value: '50', label: 'U 50' },
              { value: '60', label: 'U 60' },
              { value: '61', label: 'Ü 60' },
            ],
          },
        },
      ],
    };
  }

  getFormFields() {
    return [
      {
        className: 'section-label',
        template:
          '<hr class="color-corporate-blue"/><div class="mb-2"><h3 class="main-content-heading">' +
          this.getTranslation('race.registration.form.label') +
          '</h3></div>',
      },
      {
        key: 'team_name',
        type: 'input',
        props: {
          label: this.getTranslation('race.registration.form.team-name.label'),
          placeholder: this.getTranslation('race.registration.form.team-name.placeholder'),
          required: true,
        },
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
          },
        ],
      },
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'acceptTerms',
            type: 'checkbox',
            className: 'col-md-6 pb-5',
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
            className: 'col-md-6 pb-5',
            props: {
              label: this.getTranslation('race.registration.form.accept-contact.label'),
              description: this.getTranslation('race.registration.form.accept-contact.description'),
            },
          },
        ],
      },
      {
        fieldGroupClassName: 'row offset-md-1 col-md-10',
        fieldGroup: [
          {
            className: 'section-label',
            template:
              '<hr class="color-corporate-blue"/><div class="mb-2"><h4 class="main-content-heading">' +
              this.getTranslation('race.registration.form.member.label') +
              '</h4><p>' +
              this.getTranslation('race.registration.form.member.description') +
              '</p></div>',
          },
          ...Array(22)
            .fill(0)
            .map((_, index) => ({
              key: `members[${index}]`,
              ...new MembersFormlyModel(this.#translateService).getMembersFormFields(index),
            })),
        ],
      },
    ];
  }

  getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }

  toRegistration(status: 'NEW' | 'APPROVED' | 'INCOMPLETE' | 'COMPLETE' | 'OBSOLETE' = 'NEW') {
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
