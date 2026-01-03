import { Environment } from './environment.model';

export const environment: Environment = {
  dataServerBaseURL: 'http://localhost:9081',
  locales: ['en_US', 'de_DE'],
  defaultLocale: 'de_DE',
  sender_mail_addresses: ['testUser@test.de'],

  // KeyCloak settings
  keycloak: {
    realm: 'realm_name',
    baseUrl: 'http://localhost:8081',
    client: 'client_name',
    pkceMethod: false,
    redirectUri: window.location.origin,
    silentRefreshRedirectUri: window.location.origin + '/silent-refresh.html',
  },
};
