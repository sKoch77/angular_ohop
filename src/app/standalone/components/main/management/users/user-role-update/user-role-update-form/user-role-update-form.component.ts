import { KeycloakRealmRole } from '../../../../../../../models/keycloak/keycloak-realm-role.interface';

export class UserRoleUpdateFormlyModel {
  customer!: boolean;
  member!: boolean;
  admin!: boolean;

  fullFillModel(roles: KeycloakRealmRole[]): void {
    console.log('Filling model with roles:', roles);
    const roleNames = roles.map(role => role.name.toLowerCase());
    this.customer = roleNames.includes('customer');
    this.member = roleNames.includes('member');
    this.admin = roleNames.includes('admin');
  }

  getFormFields() {
    return [
      {
        key: 'customer',
        type: 'checkbox',
        props: {
          label: 'Customer',
        },
      },
      {
        key: 'member',
        type: 'checkbox',
        props: {
          label: 'Member',
        },
      },
    ];
  }
}
