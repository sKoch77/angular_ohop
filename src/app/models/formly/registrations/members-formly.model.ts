import { TranslateService } from '@ngx-translate/core';
import { Member } from '../../race-registrations/race-registrations.model';
import { SpecialValidators } from '../../../standalone/components/general/formly/validator/special-validators';

export interface MemberFormModel {
  firstName: string;
  lastName: string;
  age?: string;
  gender?: boolean;
}

export class MembersFormlyModel {
  members: MemberFormModel[] = [];

  infoBox: string;

  constructor(
    private translateService: TranslateService,
    membersData: Member[] = []
  ) {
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
    this.infoBox =
      '<div class="info-block"><i class="info-label">' +
      this.getTranslation('info.box.label') +
      ':</i><div>' +
      this.getTranslation('race.registration.form.member.info-box') +
      '</div></div>';
  }

  getMembersFormFields(index: number) {
    return {
      fieldGroupClassName: 'row',
      validators: {
        validation: [
          SpecialValidators.dependentlyRequired('firstName', 'lastName'),
          SpecialValidators.dependentlyRequired('lastName', 'firstName'),
        ],
      },
      fieldGroup: [
        {
          className: 'col-md-12',
          template:
            '<h5 class="main-content-heading">' +
            this.getTranslation('race.registration.form.member.position.label') +
            ' ' +
            (index + 1) +
            '</h5>',
        },
        {
          key: `firstName`,
          type: 'input',
          className: 'offset-md-2 col-md-10',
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
          className: 'offset-md-2 col-md-10',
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
          className: 'offset-md-2 col-md-10',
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
          className: 'offset-md-2 col-md-10',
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
        {
          template: '<hr class="color-corporate-black"/>',
        },
      ],
    };
  }

  getFormFields() {
    return [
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
              ...this.getMembersFormFields(index),
            })),
        ],
      },
    ];
  }

  toMemberArray(): Member[] {
    return this.members
      .filter(member => member.firstName && member.lastName)
      .map(member => {
        return {
          firstName: member.firstName,
          lastName: member.lastName,
          // in case gender is undefined set to default true => Male
          gender: member.gender ? 'Male' : 'Female',
          age: member.age,
        };
      });
  }

  getTranslation(key: string, interpolateParams?: object): string {
    return this.translateService.instant(key, interpolateParams);
  }
}
