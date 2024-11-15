import { ActionReducerMap, StoreModule } from '@ngrx/store';
import { ConfigurationEffects } from './configuration/configuration.effects';
import { configurationReducer } from './configuration/configuration.reducer';
import { CoreState } from './core-store';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { userReducer } from './user/user.reducer';
import { UserEffects } from './user/user.effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { routerReducer, StoreRouterConnectingModule } from '@ngrx/router-store';
import { CustomRouterSerializer } from '../../core/router/router.serializer';

const coreEffects = [ConfigurationEffects, UserEffects];
const coreReducers: ActionReducerMap<CoreState> = {
  router: routerReducer,
  configuration: configurationReducer,
  user: userReducer,
};

@NgModule({
  imports: [
    StoreModule.forRoot<CoreState>(coreReducers),
    EffectsModule.forRoot(coreEffects),
    StoreRouterConnectingModule.forRoot({
      serializer: CustomRouterSerializer,
    }),
    StoreDevtoolsModule.instrument({
      maxAge: 25, // Retains last 25 states
      logOnly: false,
    }),
  ],
})
export class CoreStoreModule {}
