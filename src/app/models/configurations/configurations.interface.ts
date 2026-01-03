import { KeycloakData } from './keycloak/keycloak.interface';

export interface ConfigurationsData {
  defaultLanguage: string;
  languages: string[];
  sender_mail_addresses?: string[];
  dataServerBaseURL: string;
  keycloak: KeycloakData;
}

export interface ImageNameListData {
  data: string[];
  error?: string;
}
