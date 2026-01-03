import { KeycloakRealmRoleMapper } from './keycloak-realm-role.mapper';
import { KeycloakRealmRoleData } from './keycloak-realm-role.model';
import { KeycloakUser } from './keycloak-user.interface';
import { KeycloakUserData } from './keycloak-user.model';

export class KeycloakUserMapper {
  static mapKeycloakUserData(user: KeycloakUserData, roles: KeycloakRealmRoleData[]): KeycloakUser {
    return {
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      id: user.id,
      enabled: user.enabled,
      emailVerified: user.emailVerified,
      roles: roles ? KeycloakRealmRoleMapper.fromKeycloakRealmData(roles) : [],
    };
  }
}
