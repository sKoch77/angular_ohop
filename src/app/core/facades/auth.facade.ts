import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ssoLogin } from '../../store/core/user';

@Injectable({ providedIn: 'root' })
export class AuthFacade {
  constructor(private store: Store) {}

  loginUser() {
    this.store.dispatch(ssoLogin());
  }
}
