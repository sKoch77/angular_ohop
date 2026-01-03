import { ConfigurationsData } from './configurations.interface';
import { Configurations, Language } from './configurations.model';

export class ConfigurationsMapper {
  static fromData(data: ConfigurationsData): Configurations {
    return {
      selectedLanguage: { id: data.defaultLanguage },
      languages: ConfigurationsMapper.mapLanguages(data.languages),
      sender_mail_addresses: data.sender_mail_addresses || [],
      dataServerBaseURL: data.dataServerBaseURL,
      keycloak: data.keycloak,
    };
  }

  private static mapLanguages(data: string[]): Language[] {
    return data.map(entry => {
      return {
        id: entry,
      };
    });
  }
}
