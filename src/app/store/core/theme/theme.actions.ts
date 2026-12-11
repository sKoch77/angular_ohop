import { createAction } from '@ngrx/store';

import { ThemeId } from '../../../models/theme/theme.model';
import { payload } from '../../../utils/ngrx-creators';

export const loadTheme = createAction('[DB Event Action] Load Theme');

export const loadThemeSuccessful = createAction(
  '[DB Event Action] Load Theme Successful',
  payload<{ theme: ThemeId }>()
);

export const chooseTheme = createAction('[DB Event Action] Choose Theme', payload<{ theme: ThemeId }>());

export const chooseThemeSuccessful = createAction(
  '[DB Event Action] Choose Theme Successful',
  payload<{ theme: ThemeId }>()
);
