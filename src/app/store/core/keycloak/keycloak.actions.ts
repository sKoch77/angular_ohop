import { createAction } from '@ngrx/store';
import { KeycloakUser } from '../../../models/keycloak/keycloak-user.interface';
import { payload } from '../../../utils/ngrx-creators';
import { HttpError } from '../../../models/http-error/http-error.model';

import { KeycloakRealmRoleData } from '../../../models/keycloak/keycloak-realm-role.model';
import { KeycloakRealmRole } from '../../../models/keycloak/keycloak-realm-role.interface';

export const loadKeycloakUser = createAction('[DB Event Action] Load Keycloak User', payload<{ userId: string }>());

export const loadKeycloakUserSuccessful = createAction(
  '[DB Event Action] Load Keycloak User Successful',
  payload<{ user: KeycloakUser }>()
);

export const loadKeycloakUserFail = createAction(
  '[DB Event Action] Load Keycloak User Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const loadKeycloakUsers = createAction('[DB Event Action] Load Keycloak Users');

export const loadKeycloakUsersSuccessful = createAction(
  '[DB Event Action] Load Keycloak Users Successful',
  payload<{ list: KeycloakUser[] }>()
);

export const loadKeycloakUsersFail = createAction(
  '[DB Event Action] Load Keycloak Users Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const loadRealmRoles = createAction('[DB Event Action] Load Keycloak Realm Roles');

export const loadRealmRolesSuccessful = createAction(
  '[DB Event Action] Load Keycloak Realm Roles Successful',
  payload<{ roles: KeycloakRealmRoleData[] }>()
);

export const loadRealmRolesFail = createAction(
  '[DB Event Action] Load Keycloak Realm Roles Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const updateUserRealmRoles = createAction(
  '[DB Event Action] Update User Realm Roles',
  payload<{ userId: string; assign: KeycloakRealmRole[]; unassign: KeycloakRealmRole[] }>()
);

export const updateUserRealmRolesSuccessful = createAction(
  '[DB Event Action] Update User Realm Roles Successful',
  payload<{ userId: string }>()
);

export const updateUserRealmRolesFail = createAction(
  '[DB Event Action] Update User Realm Roles Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const deleteUser = createAction('[DB Event Action] Delete User', payload<{ userId: string }>());

export const deleteUserSuccessful = createAction(
  '[DB Event Action] Delete User Successful',
  payload<{ userId: string }>()
);

export const deleteUserFail = createAction('[DB Event Action] Delete User Fail', (props: { error: HttpError }) => ({
  payload: { error: props.error },
}));

export const sendGDPREmail = createAction('[DB Event Action] Send GDPR Email', payload<{ user: KeycloakUser }>());

export const sendGDPREmailSuccessful = createAction(
  '[DB Event Action] Send GDPR Email Successful',
  payload<{ userId: string }>()
);

export const sendGDPREmailFail = createAction(
  '[DB Event Action] Send GDPR Email Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);
