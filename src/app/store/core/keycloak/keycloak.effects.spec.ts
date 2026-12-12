import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject, take, throwError, toArray } from 'rxjs';
import { KeycloakService } from '../../../services/keycloak/keycloak.service';
import { UsersService } from '../../../services/users/users.service';
import {
  loadKeycloakUsers,
  loadKeycloakUsersFail,
  loadKeycloakUsersSuccessful,
  loadRealmRoles,
} from './keycloak.actions';
import { KeycloakEffects } from './keycloak.effects';

describe('KeycloakEffects', () => {
  it('should handle failure and load users followed by realm roles on a later request', done => {
    const actions$ = new ReplaySubject<Action>(1);
    const service = jasmine.createSpyObj<KeycloakService>('KeycloakService', ['getAllUsers']);
    const error = new HttpErrorResponse({ status: 500 });
    const users = [{ id: '1', username: 'user' }];
    service.getAllUsers.and.returnValues(
      throwError(() => error),
      of(users)
    );
    TestBed.configureTestingModule({
      providers: [
        KeycloakEffects,
        provideMockActions(() => actions$),
        { provide: KeycloakService, useValue: service },
        { provide: UsersService, useValue: {} },
      ],
    });

    TestBed.inject(KeycloakEffects)
      .loadKeyCloakUserList$.pipe(take(3), toArray())
      .subscribe(actions => {
        expect(actions).toEqual([
          loadKeycloakUsersFail({ error }),
          loadKeycloakUsersSuccessful({ list: users }),
          loadRealmRoles(),
        ]);
        done();
      });
    actions$.next(loadKeycloakUsers());
    actions$.next(loadKeycloakUsers());
  });
});
