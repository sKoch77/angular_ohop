import { createReducer, on } from '@ngrx/store';

import { DEFAULT_THEME_ID, Theme, THEMES, ThemeId } from '../../../models/theme/theme.model';
import { chooseThemeSuccessful, loadThemeSuccessful } from './theme.actions';

export interface ThemeState {
  themes: readonly Theme[];
  activeTheme: ThemeId;
}

export const initialThemeState: ThemeState = {
  themes: THEMES,
  activeTheme: DEFAULT_THEME_ID,
};

export const themeReducer = createReducer(
  initialThemeState,
  on(
    loadThemeSuccessful,
    chooseThemeSuccessful,
    (state, action): ThemeState => ({
      ...state,
      activeTheme: action.payload.theme,
    })
  )
);
