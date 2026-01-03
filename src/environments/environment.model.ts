import { KeycloakData } from '../app/models/configurations/keycloak/keycloak.interface';

export interface Environment {
  dataServerBaseURL: string;
  locales: string[];
  defaultLocale: string;
  sender_mail_addresses?: string[];

  // KeyCloak settings
  keycloak: KeycloakData;
}
