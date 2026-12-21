import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { CoreState } from '../../store/core/core/core.reducer';
import { getConfiguration, getDataServerBaseURL, getKeycloakData } from '../../store/core/core';

@Injectable({ providedIn: 'root' })
export class ConfigurationsFacade {
  private store = inject<Store<{ core: CoreState }>>(Store);

  configurations$ = this.store.pipe(select(getConfiguration));

  keycloakData$ = this.store.pipe(select(getKeycloakData));

  baseURL$ = this.store.pipe(select(getDataServerBaseURL));
}
