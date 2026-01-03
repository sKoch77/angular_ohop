import { createReducer, on } from '@ngrx/store';

import {
  deleteRaceRegistrationFail,
  deleteRaceRegistrationSuccessful,
  loadConfigurations,
  loadConfigurationsSuccessful,
  loadImageNameList,
  loadImageNameListSuccessful,
  loadRaceRegistrationByUser,
  loadRaceRegistrationByUserFail,
  loadRaceRegistrationByUserSuccessful,
  loadRaceRegistrations,
  loadRaceRegistrationsFail,
  loadRaceRegistrationsSuccessful,
  setLanguage,
  ssoLoginSuccessful,
  updateRaceRegistration,
  updateRaceRegistrationFail,
  updateRaceRegistrationSuccessful,
  updateRaceRegistrationTeamMemberList,
  updateRaceRegistrationTeamMemberListFail,
  updateRaceRegistrationTeamMemberListSuccessful,
} from './core.actions';
import { Language } from '../../../models/configurations/configurations.model';
import { User } from '../../../models/users/users.model';
import { setErrorOn, setLoadingOn, unsetLoadingAndErrorOn } from '../../../utils/ngrx-creators';
import { HttpError } from '../../../models/http-error/http-error.model';
import { RaceRegistration } from '../../../models/race-registrations/race-registrations.model';
import { KeycloakData } from '../../../models/configurations/keycloak/keycloak.interface';

export interface ConfigurationState {
  selectedLanguage: Language;
  languages: Language[];
  sender_email_address: string;
  loading: boolean;
  raceRegistrations?: RaceRegistration[];
  dataServerBaseURL?: string;
  keycloak?: KeycloakData;
}

export const initialConfigurationState: ConfigurationState = {
  selectedLanguage: { id: 'de_DE' },
  languages: [],
  sender_email_address: '',
  loading: false,
};

export interface CoreState {
  configuration: ConfigurationState;
  image_name_list?: string[];
  user?: User;
  loading: boolean;
  error?: HttpError;
}

const initialState: CoreState = {
  configuration: initialConfigurationState,
  user: undefined,
  loading: false,
};

export const coreReducer = createReducer(
  initialState,
  setLoadingOn(
    loadConfigurations,
    loadImageNameList,
    loadRaceRegistrations,
    loadRaceRegistrationByUser,
    updateRaceRegistration,
    updateRaceRegistrationTeamMemberList
  ),
  unsetLoadingAndErrorOn(
    loadConfigurationsSuccessful,
    loadImageNameListSuccessful,
    loadRaceRegistrationsSuccessful,
    loadRaceRegistrationByUserSuccessful,
    updateRaceRegistrationSuccessful,
    updateRaceRegistrationTeamMemberListSuccessful,
    deleteRaceRegistrationSuccessful
  ),
  setErrorOn(
    loadRaceRegistrationsFail,
    loadRaceRegistrationByUserFail,
    updateRaceRegistrationFail,
    deleteRaceRegistrationFail,
    updateRaceRegistrationTeamMemberListFail
  ),
  on(loadConfigurationsSuccessful, (state, action): CoreState => {
    const config = {
      ...action.payload.config,
    };

    return {
      ...state,
      configuration: config ? (config as ConfigurationState) : initialConfigurationState,
    };
  }),
  on(loadImageNameListSuccessful, (state, action): CoreState => {
    const list = {
      ...action.payload.list,
    };

    return {
      ...state,
      image_name_list: list ? list : [],
    };
  }),
  on(setLanguage, (state, action): CoreState => {
    const config = action.payload.language;

    return {
      ...state,
      configuration: state.configuration
        ? {
            ...state.configuration,
            selectedLanguage: config,
          }
        : initialConfigurationState,
    };
  }),
  on(ssoLoginSuccessful, (state, action): CoreState => {
    const user = {
      ...action.payload.user,
    };

    return {
      ...state,
      user: user,
    };
  }),
  on(loadRaceRegistrationByUserSuccessful, (state, action): CoreState => {
    const raceRegistration = action.payload.raceRegistration;

    return {
      ...state,
      configuration: {
        ...state.configuration,
        raceRegistrations: raceRegistration || [],
      },
    };
  }),
  on(loadRaceRegistrationsSuccessful, (state, action): CoreState => {
    const registrations = action.payload.raceRegistrations;
    return {
      ...state,
      configuration: {
        ...state.configuration,
        raceRegistrations: registrations,
      },
    };
  }),
  on(deleteRaceRegistrationSuccessful, (state, action): CoreState => {
    const registrations =
      state.configuration.raceRegistrations?.filter(raceRegistration => raceRegistration.id !== action.payload.id) ||
      [];
    return {
      ...state,
      configuration: {
        ...state.configuration,
        raceRegistrations: registrations,
      },
    };
  })
);
