import { ConfigurationsData } from './configurations.interface';
import { ConfigurationsMapper } from './configurations.mapper';

describe('ConfigurationsMapper', () => {
  const data: ConfigurationsData = {
    defaultLanguage: 'de_DE',
    languages: ['de_DE', 'en_US'],
    sender_mail_addresses: ['info@example.com'],
    dataServerBaseURL: 'http://api',
    keycloak: {
      baseUrl: 'http://keycloak',
      realm: 'realm',
      client: 'client',
      pkceMethod: 'S256',
      redirectUri: 'http://app',
      silentRefreshRedirectUri: 'http://app/silent-refresh.html',
    },
  };

  it('should map the configuration data to the domain model', () => {
    expect(ConfigurationsMapper.fromData(data)).toEqual({
      selectedLanguage: { id: 'de_DE', shortName: 'DE' },
      languages: [
        { id: 'de_DE', shortName: 'DE' },
        { id: 'en_US', shortName: 'EN' },
      ],
      sender_mail_addresses: ['info@example.com'],
      dataServerBaseURL: 'http://api',
      keycloak: data.keycloak,
    });
  });

  it('should default missing sender mail addresses to an empty list', () => {
    const withoutSenders: ConfigurationsData = { ...data, sender_mail_addresses: undefined };

    expect(ConfigurationsMapper.fromData(withoutSenders).sender_mail_addresses).toEqual([]);
  });

  it('should map an empty language list', () => {
    expect(ConfigurationsMapper.fromData({ ...data, languages: [] }).languages).toEqual([]);
  });
});
