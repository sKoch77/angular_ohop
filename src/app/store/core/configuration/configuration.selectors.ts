import { createSelector } from '@ngrx/store';
import { getCoreState } from '../core-store';

export const getConfigurationState = createSelector(getCoreState, state => state.configuration);

export const getConfigurationLoading = createSelector(getConfigurationState, state => state.loading);

export const getConfiguration = createSelector(getCoreState, state => state.configuration);

export const getSelectedLanguage = createSelector(getConfigurationState, state => state.selectedLanguage);

export const getLanguages = createSelector(getConfigurationState, state => state.languages);
