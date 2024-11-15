import { createAction } from '@ngrx/store';
import { payload } from '../../../utils/ngrx-creators';
import { Configurations } from '../../../models/configurations/configurations.model';

export const loadConfigurations = createAction('[DB Event Action] LoadConfigurations');

export const loadConfigurationsSuccessful = createAction(
  '[DB Event Action] LoadConfigurations Successful',
  payload<{ config: Configurations }>()
);

export const setLanguage = createAction(
  '[DB Event Action] Set Language',
  payload<{ config: { id: string; translation_key: string } }>()
);
