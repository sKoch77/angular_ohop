import { LanguageType } from '../../utils/db-event.types';

export interface ConfigurationsData {
  defaultLanguage: LanguageType;
  languages: LanguageType[];
  instagram_url?: string;
  youtube_url?: string;
  sender_mail_address?: string;
}
