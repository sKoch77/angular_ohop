import { createSelector } from '@ngrx/store';

import { ThemeState } from './theme.reducer';

const getThemeState = (state: { theme: ThemeState }) => state.theme;

export const getThemes = createSelector(getThemeState, (state: ThemeState) => state.themes);

export const getActiveTheme = createSelector(getThemeState, (state: ThemeState) => state.activeTheme);
