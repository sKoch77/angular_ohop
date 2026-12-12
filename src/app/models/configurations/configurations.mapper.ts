import { ConfigurationsData } from './configurations.interface';
import { Configurations, Language } from './configurations.model';

export class ConfigurationsMapper {
  static fromData(data: ConfigurationsData): Configurations {
    return {
      selectedLanguage: ConfigurationsMapper.mapLanguage(data.defaultLanguage),
      languages: ConfigurationsMapper.mapLanguages(data.languages),
      sender_mail_addresses: data.sender_mail_addresses || [],
      dataServerBaseURL: data.dataServerBaseURL,
      keycloak: data.keycloak,
    };
  }

  private static mapLanguages(data: string[]): Language[] {
    return data.map(entry => ConfigurationsMapper.mapLanguage(entry));
  }

  // 'de_DE' -> 'DE', 'en_US' -> 'EN'
  private static mapLanguage(id: string): Language {
    return { id, shortName: id.split('_')[0].toUpperCase() };
  }
}
