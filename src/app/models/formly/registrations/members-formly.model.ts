import { TranslateService } from '@ngx-translate/core';
import { SpecialValidators } from '../../../standalone/components/general/formly/validator/special-validators';
import { Member } from '../../race-registrations/race-registrations.model';

export interface MemberFormModel {
  firstName: string;
  lastName: string;
  age?: string;
  gender?: boolean;
}

/**
 * Maps the form members to domain members: incomplete members are skipped and the
 * gender checkbox ("male") is converted to 'Male' / 'Female'.
 */
export function toMembers(members: (MemberFormModel | undefined)[]): Member[] {
  return members
    .filter((member): member is MemberFormModel => !!member?.firstName && !!member.lastName)
    .map(member => ({
      firstName: member.firstName,
      lastName: member.lastName,
      gender: member.gender ? 'Male' : 'Female',
      age: member.age,
    }));
}

export class MembersFormlyModel {
  members: MemberFormModel[] = [];

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService: TranslateService;

  constructor(translateService: TranslateService, membersData: Member[] = []) {
    this.#translateService = translateService;
    // Initialize members array with 22 separate empty Member objects
    this.members = Array(22)
      .fill(null)
      .map(
        () =>
          ({
            firstName: '',
            lastName: '',
          }) as MemberFormModel
      );

    if (membersData && membersData.length > 0) {
      // Copy provided members to the beginning of the array
      membersData.forEach((member, index) => {
        if (index < this.members.length) {
          this.members[index] = { ...member, gender: member.gender === 'Male' ? true : false }; // Create a copy of the member object
        }
      });
    }
  }

  getMembersFormFields(index: number) {
    return {
      fieldGroupClassName: 'team-members-form',
      validators: {
        validation: [
          SpecialValidators.dependentlyRequired('firstName', 'lastName'),
          SpecialValidators.dependentlyRequired('lastName', 'firstName'),
        ],
      },
      fieldGroup: [
        {
          template:
            '<hr class="color-corporate"/>' +
            '<span class="team-members-heading">' +
            this.getTranslation('race.registration.form.member.position.label') +
            ' ' +
            (index + 1) +
            '</span>',
        },
        {
          key: `firstName`,
          type: 'input',
          props: {
            placeholder: this.getTranslation('race.registration.form.first-name.placeholder'),
            label: this.getTranslation('race.registration.form.first-name.label').concat(': *'),
            type: 'text',
            labelPosition: 'before',
          },
          validation: {
            messages: {
              dependentlyRequired: this.getTranslation(
                'race.registration.form.validation.dependent-required.firstName'
              ),
            },
          },
          wrappers: ['form-field-horizontal', 'validation'],
        },
        {
          key: `lastName`,
          type: 'input',
          props: {
            placeholder: this.getTranslation('race.registration.form.last-name.placeholder'),
            type: 'text',
            label: this.getTranslation('race.registration.form.last-name.label').concat(': *'),
            labelPosition: 'before',
          },
          validation: {
            messages: {
              dependentlyRequired: this.getTranslation('race.registration.form.validation.dependent-required.lastName'),
            },
          },
          wrappers: ['form-field-horizontal', 'validation'],
        },
        {
          key: `age`,
          type: 'select',
          props: {
            label: this.getTranslation('race.registration.form.age.label').concat(':'),
            placeholder: this.getTranslation('race.registration.form.age.placeholder'),
            options: [
              { value: '20', label: 'U 20' },
              { value: '30', label: 'U 30' },
              { value: '40', label: 'U 40' },
              { value: '50', label: 'U 50' },
              { value: '60', label: 'U 60' },
              { value: '61', label: 'Ü 60' },
            ],
            labelPosition: 'before',
          },
          wrappers: ['form-field-horizontal'],
        },
        {
          key: `gender`,
          type: 'checkbox',
          props: {
            title: this.getTranslation('race.registration.form.gender.label').concat(':'),
            indeterminate: false,
            tooltip: {
              text: this.getTranslation('race.registration.form.gender.tooltip.description'),
              title: this.getTranslation('race.registration.form.gender.tooltip.title'),
              iconSize: 'bi-small',
            },
          },
          wrappers: ['form-field-checkbox-horizontal'],
        },
      ],
    };
  }

  getFormFields() {
    return Array(22)
      .fill(0)
      .map((_, index) => ({
        key: `members[${index}]`,
        ...this.getMembersFormFields(index),
      }));
  }

  toMemberArray(): Member[] {
    return toMembers(this.members);
  }

  getTranslation(key: string, interpolateParams?: object): string {
    return this.#translateService.instant(key, interpolateParams);
  }
}
