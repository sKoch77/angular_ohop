import { createReducer, on } from '@ngrx/store';
import { loadConfigurations, loadConfigurationsSuccessful, setLanguage } from './configuration.actions';
import { LanguageType } from '../../../utils/db-event.types';

export interface ConfigurationState {
  selectedLanguage: { id: string; translation_key: string };
  languages: { id: LanguageType; translation_key: string }[];
  instagram_url: string;
  youtube_url: string;
  sender_email_address: string;
  loading: boolean;
}

const initialState: ConfigurationState = {
  selectedLanguage: { id: 'de_DE', translation_key: 'nav.language.german' },
  languages: [],
  instagram_url: '',
  youtube_url: '',
  sender_email_address: '',
  loading: false,
};

export const configurationReducer = createReducer(
  initialState,
  on(loadConfigurations, (state): ConfigurationState => {
    return {
      ...state,
      loading: true,
    };
  }),
  on(loadConfigurationsSuccessful, (state, action): ConfigurationState => {
    const config = {
      ...action.payload.config,
    };

    return {
      ...state,
      loading: false,
      selectedLanguage: config.selectedLanguage,
      languages: config.languages ? config.languages : state.languages,
      instagram_url: config.instagram_url ? config.instagram_url : state.instagram_url,
      youtube_url: config.youtube_url ? config.youtube_url : state.youtube_url,
      sender_email_address: config.sender_mail_address ? config.sender_mail_address : state.sender_email_address,
    };
  }),
  on(setLanguage, (state, action): ConfigurationState => {
    const config = action.payload.config;

    return {
      ...state,
      selectedLanguage: config,
    };
  })
);
