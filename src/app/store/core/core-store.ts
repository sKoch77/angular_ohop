import { Selector } from '@ngrx/store';

import { ConfigurationState } from './configuration/configuration.reducer';
import { UserState } from './user/user.reducer';
import { RouterState } from '../../core/router/router.reducer';
import { RouterReducerState } from '@ngrx/router-store';

export interface CoreState {
  router: RouterReducerState<RouterState>;
  configuration: ConfigurationState;
  user: UserState;
}

export const getCoreState: Selector<CoreState, CoreState> = state => state;
