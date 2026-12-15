import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, mergeMap, concatMap } from 'rxjs/operators';
import { merge, EMPTY } from 'rxjs';
import { mapErrorToAction } from '../../../utils/operators';
import { KeycloakService } from '../../../services/keycloak/keycloak.service';
import {
  deleteUser,
  deleteUserFail,
  deleteUserSuccessful,
  loadKeycloakUserFail,
  loadKeycloakUsers,
  loadKeycloakUsersFail,
  loadKeycloakUsersSuccessful,
  loadKeycloakUserSuccessful,
  loadRealmRoles,
  loadRealmRolesFail,
  loadRealmRolesSuccessful,
  sendGDPREmail,
  sendGDPREmailFail,
  sendGDPREmailSuccessful,
  updateUserRealmRoles,
  updateUserRealmRolesFail,
  updateUserRealmRolesSuccessful,
} from './keycloak.actions';
import { successMessage } from '../messages';
import { UsersService } from '../../../services/users/users.service';

@Injectable()
export class KeycloakEffects {
  private actions$ = inject(Actions);
  private authenticationService = inject(KeycloakService);
  private usersService = inject(UsersService);

  loadKeyCloakUserList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadKeycloakUsers),
      switchMap(() =>
        this.authenticationService.getAllUsers().pipe(
          mergeMap(list => [loadKeycloakUsersSuccessful({ list }), loadRealmRoles()]),
          mapErrorToAction(loadKeycloakUsersFail)
        )
      )
    )
  );

  loadKeyCloakUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateUserRealmRolesSuccessful),
      switchMap(action =>
        this.authenticationService.getUserById(action.payload.userId).pipe(
          map(user => loadKeycloakUserSuccessful({ user })),
          mapErrorToAction(loadKeycloakUserFail)
        )
      )
    )
  );

  loadRealmRoleList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadRealmRoles),
      switchMap(() =>
        this.authenticationService.getRealmRoles().pipe(
          map(list => loadRealmRolesSuccessful({ roles: list })),
          mapErrorToAction(loadRealmRolesFail)
        )
      )
    )
  );

  updateUserRole$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateUserRealmRoles),
      concatMap(action => {
        const observables = [];

        if (action.payload.assign?.length > 0) {
          observables.push(
            this.authenticationService.assignRealmRole(action.payload.userId, action.payload.assign).pipe(
              concatMap(() => [
                updateUserRealmRolesSuccessful({ userId: action.payload.userId }),
                successMessage({ message: 'users.management.role.assign.success' }),
              ]),
              mapErrorToAction(updateUserRealmRolesFail)
            )
          );
        }
        if (action.payload.unassign?.length > 0) {
          observables.push(
            this.authenticationService.unassignRealmRole(action.payload.userId, action.payload.unassign).pipe(
              concatMap(() => [
                updateUserRealmRolesSuccessful({ userId: action.payload.userId }),
                successMessage({ message: 'users.management.role.unassign.success' }),
              ]),
              mapErrorToAction(updateUserRealmRolesFail)
            )
          );
        }

        return observables.length > 0 ? merge(...observables) : EMPTY;
      })
    )
  );

  deleteUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteUser),
      switchMap(action =>
        this.authenticationService.deleteUser(action.payload.userId).pipe(
          concatMap(() => [
            deleteUserSuccessful({ userId: action.payload.userId }),
            successMessage({ message: 'users.management.delete.success' }),
          ]),
          mapErrorToAction(deleteUserFail)
        )
      )
    )
  );

  sendGDPREmail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(sendGDPREmail),
      switchMap(action =>
        this.usersService.sendGDPREmail(action.payload.user).pipe(
          concatMap(() => [
            sendGDPREmailSuccessful({ userId: action.payload.user.id || '' }),
            successMessage({ message: 'users.management.gdpr.email.success' }),
          ]),
          mapErrorToAction(sendGDPREmailFail)
        )
      )
    )
  );
}
