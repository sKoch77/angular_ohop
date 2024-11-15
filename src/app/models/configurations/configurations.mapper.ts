import { LanguageType } from '../../utils/db-event.types';
import { ConfigurationsData } from './configurations.interface';
import { Configurations } from './configurations.model';

export class ConfigurationsMapper {
  static fromData(data: ConfigurationsData): Configurations {
    return {
      selectedLanguage: ConfigurationsMapper.getLanguage(data.defaultLanguage),
      languages: ConfigurationsMapper.getLanguages(data.languages),
      instagram_url: data.instagram_url,
      youtube_url: data.youtube_url,
      sender_mail_address: data.sender_mail_address,
    };
  }

  private static getLanguages(data: LanguageType[]): { id: LanguageType; translation_key: string }[] {
    return data.map(entry => {
      return {
        id: entry,
        translation_key: entry === 'de_DE' ? 'nav.language.german' : 'nav.language.english',
      };
    });
  }

  private static getLanguage(data: LanguageType): { id: string; translation_key: string } {
    return { id: data, translation_key: data === 'de_DE' ? 'nav.language.german' : 'nav.language.english' };
  }
}
