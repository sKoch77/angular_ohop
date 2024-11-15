import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { getLoggedInUser, ssoLogin } from '../../store/core/user';
import { CoreState } from '../../store/core/core-store';

@Injectable({ providedIn: 'root' })
export class AccountFacade {
  constructor(private store: Store<CoreState>) {}

  user$ = this.store.pipe(select(getLoggedInUser));

  loginUser() {
    this.store.dispatch(ssoLogin());
  }
}
