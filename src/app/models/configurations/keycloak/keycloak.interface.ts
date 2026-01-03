import { KeycloakPkceMethod } from 'keycloak-js';

export const ROLES: {
  readonly ADMIN: 'admin';
  readonly MEMBER: 'member';
  readonly CUSTOMER: 'customer';
} = {
  ADMIN: 'admin',
  MEMBER: 'member',
  CUSTOMER: 'customer',
};

export interface KeycloakData {
  baseUrl: string;
  realm: string;
  client: string;
  pkceMethod: KeycloakPkceMethod;
  redirectUri: string;
  silentRefreshRedirectUri: string;
}
