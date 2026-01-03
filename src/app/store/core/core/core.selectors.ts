import { createSelector } from '@ngrx/store';
import { ConfigurationState, CoreState } from '../core/core.reducer';

const getCoreState = (state: { core: CoreState }) => state.core;

export const getConfigurationState = (state: { core: CoreState }) => state.core.configuration;

export const getConfigurationLoading = createSelector(
  getConfigurationState,
  (state: ConfigurationState) => state.loading
);

export const getConfiguration = createSelector(getConfigurationState, (state: ConfigurationState) => state);

export const getDataServerBaseURL = createSelector(
  getConfigurationState,
  (state: ConfigurationState) => state.dataServerBaseURL
);

export const getKeycloakData = createSelector(getConfigurationState, (state: ConfigurationState) => state.keycloak);

export const getSelectedLanguage = createSelector(
  getConfigurationState,
  (state: ConfigurationState) => state.selectedLanguage
);

export const getLanguages = createSelector(getConfigurationState, (state: ConfigurationState) => state.languages);

export const getUser = createSelector(getCoreState, (state: CoreState) => state.user);

export const getImageNameList = createSelector(getCoreState, (state: CoreState) => state.image_name_list);

export const getRaceRegistrations = createSelector(
  getCoreState,
  (state: CoreState) => state.configuration.raceRegistrations
);

export const getRaceRegistration = (id: string) =>
  createSelector(getCoreState, (state: CoreState) => {
    return state.configuration?.raceRegistrations?.find(raceRegistration => raceRegistration.userId === id);
  });
