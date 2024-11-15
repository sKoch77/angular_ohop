import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  getUserList,
  getUserListFail,
  getUserListSuccessful,
  getUserProfile,
  getUserProfileFail,
  getUserProfileSuccessful,
  processUserProfile,
  ssoLogin,
} from './user.actions';
import { debounceTime, filter, map, switchMap } from 'rxjs/operators';
import { AuthenticationService } from '../../../services/authentication/authentication.service';
import { EMPTY } from 'rxjs';
import { mapErrorToAction } from '../../../utils/operators';
import { UsersService } from '../../../services/users/users.service';

@Injectable()
export class UserEffects {
  constructor(
    private actions$: Actions,
    private authenticationService: AuthenticationService,
    private usersService: UsersService
  ) {}

  loginSSO$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ssoLogin),
        switchMap(() => {
          this.authenticationService.loginSSO();
          return EMPTY;
        })
      ),
    { dispatch: false }
  );

  getUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(getUserProfile),
      map(action => action.payload.token),
      debounceTime(1000),
      filter(token => !!token),
      switchMap(token =>
        this.authenticationService.userProfile.pipe(
          map(data => processUserProfile({ kC_profile: data, token: token })),
          mapErrorToAction(getUserProfileFail)
        )
      )
    )
  );

  processUserProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(processUserProfile),
      map(payload => payload.payload),
      switchMap(payload =>
        this.usersService.getUserProfile(payload.kC_profile.info.sub, payload.token).pipe(
          map(user => getUserProfileSuccessful({ data: user })),
          mapErrorToAction(getUserProfileFail)
        )
      )
    )
  );

  getUserList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(getUserList),
      map(action => action.payload.token),
      switchMap(token =>
        this.usersService.getUserList(token).pipe(
          map(users => getUserListSuccessful({ users })),
          mapErrorToAction(getUserListFail)
        )
      )
    )
  );
}
