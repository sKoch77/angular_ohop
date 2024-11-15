import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { switchMap, map } from 'rxjs';
import { ConfigurationService } from '../../../services/configurations/configurations.services';
import { loadConfigurations, loadConfigurationsSuccessful } from './configuration.actions';

@Injectable()
export class ConfigurationEffects {
  constructor(
    private actions$: Actions,
    private configurationService: ConfigurationService,
    private store: Store
  ) {}

  loadConfigurations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadConfigurations),
      switchMap(() =>
        this.configurationService.getConfigurations().pipe(map(config => loadConfigurationsSuccessful({ config })))
      )
    )
  );
}
