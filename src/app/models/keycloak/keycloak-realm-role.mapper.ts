import { CUSTOMER_TYPE } from '../../utils/db-event.types';
import { KeycloakRealmRole } from './keycloak-realm-role.interface';
import { KeycloakRealmRoleData } from './keycloak-realm-role.model';

export class KeycloakRealmRoleMapper {
  private static readonly acceptedCustomerTypes: string[] = Object.keys(CUSTOMER_TYPE);
  static fromKeycloakRealmData(roles: KeycloakRealmRoleData[]): KeycloakRealmRole[] {
    return roles
      .filter(role => this.acceptedCustomerTypes.includes(role.name))
      .map(role => KeycloakRealmRoleMapper.mapRealmRoleData(role));
  }

  static mapRealmRoleData(data: KeycloakRealmRoleData): KeycloakRealmRole {
    return {
      name: data.name,
      id: data.id,
    };
  }
}
