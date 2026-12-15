import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { KeycloakRealmRole } from '../../../../../../../models/keycloak/keycloak-realm-role.interface';

export class UserRoleUpdateFormlyModel {
  customer!: boolean;
  member!: boolean;

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService = inject(TranslateService);

  fullFillModel(roles: KeycloakRealmRole[]): void {
    const roleNames = roles.map(role => role.name.toLowerCase());
    this.customer = roleNames.includes('customer');
    this.member = roleNames.includes('member');
  }

  getFormFields() {
    return [
      {
        key: 'customer',
        type: 'checkbox',
        props: {
          label: this.getTranslation('users.management.edit.role.customer.label'),
        },
      },
      {
        key: 'member',
        type: 'checkbox',
        props: {
          label: this.getTranslation('users.management.edit.role.member.label'),
        },
      },
    ];
  }

  private getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }
}
