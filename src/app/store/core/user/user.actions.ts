import { createAction } from '@ngrx/store';
import { httpError, payload } from '../../../utils/ngrx-creators';
import { User } from '../../../models/users/users.model';
import { KeyCloak_UserProfile } from '../../../models/users/identity_provider.interface';

export const ssoLogin = createAction('[DB Event Action] Login User via Redirect');

export const getUserProfile = createAction('[DB Event Action] Get User Profile', payload<{ token: string }>());

export const processUserProfile = createAction(
  '[DB Event Action] Create User and Get User Profile',
  payload<{ kC_profile: KeyCloak_UserProfile; token: string }>()
);

export const getUserProfileSuccessful = createAction(
  '[DB Event Action] Get User Profile Successful',
  payload<{ data: User }>()
);

export const getUserProfileFail = createAction('[DB Event Action] Get User Profile Fail', httpError());

export const getUserList = createAction('[DB Event Action] Get User List', payload<{ token: string }>());

export const getUserListSuccessful = createAction(
  '[DB Event Action] Get User List Successful',
  payload<{ users: User[] }>()
);

export const getUserListFail = createAction('[DB Event Action] Get User List Fail', httpError());
