import { LanguageType } from '../../utils/db-event.types';

export interface Configurations {
  selectedLanguage: { id: string; translation_key: string };
  languages?: { id: LanguageType; translation_key: string }[];
  instagram_url?: string;
  youtube_url?: string;
  sender_mail_address?: string;
}
