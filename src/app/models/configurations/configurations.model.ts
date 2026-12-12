import { KeycloakData } from './keycloak/keycloak.interface';

export interface Language {
  id: string;
  shortName: string;
}

export interface Configurations {
  dataServerBaseURL: string;
  selectedLanguage: Language;
  languages?: Language[];
  sender_mail_addresses?: string[];
  keycloak?: KeycloakData;
}
