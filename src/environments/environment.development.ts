import { KeycloakPkceMethod } from 'keycloak-js';
import { Environment } from './environment.model';

// Declare global window interface for environment variables
declare global {
  interface Window {
    __env?: {
      dataServerBaseURL?: string;
      locales?: string[];
      defaultLocale?: string;
      senderMailAddresses?: string[];
      keycloak?: {
        baseUrl?: string;
        realm?: string;
        client?: string;
        pkceMethod?: string;
      };
    };
  }
}

// Default values (used in development or as fallback)
const defaults: Environment = {
  dataServerBaseURL: 'http://localhost:9081',
  locales: ['en_US', 'de_DE'],
  defaultLocale: 'de_DE',
  sender_mail_addresses: ['testUser@test.de'],

  // KeyCloak settings
  keycloak: {
    realm: 'db_event',
    baseUrl: 'http://localhost:8081/keycloak',
    client: 'frontend_access',
    pkceMethod: 'S256',
    redirectUri: window.location.origin,
    silentRefreshRedirectUri: window.location.origin + '/silent-refresh.html',
  },
};

// Merge default values with runtime environment variables from window.__env
export const environment: Environment = {
  dataServerBaseURL: window.__env?.dataServerBaseURL || defaults.dataServerBaseURL,
  locales: window.__env?.locales || defaults.locales,
  defaultLocale: window.__env?.defaultLocale || defaults.defaultLocale,
  sender_mail_addresses: window.__env?.senderMailAddresses || defaults.sender_mail_addresses,

  keycloak: {
    realm: window.__env?.keycloak?.realm || defaults.keycloak.realm,
    baseUrl: window.__env?.keycloak?.baseUrl || defaults.keycloak.baseUrl,
    client: window.__env?.keycloak?.client || defaults.keycloak.client,
    pkceMethod: (window.__env?.keycloak?.pkceMethod as KeycloakPkceMethod) || defaults.keycloak.pkceMethod,
    redirectUri: defaults.keycloak.redirectUri,
    silentRefreshRedirectUri: defaults.keycloak.silentRefreshRedirectUri,
  },
};
