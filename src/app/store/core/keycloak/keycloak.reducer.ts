import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { HttpError } from '../../../models/http-error/http-error.model';
import { setErrorOn, setLoadingOn, unsetLoadingAndErrorOn } from '../../../utils/ngrx-creators';
import { KeycloakUser } from '../../../models/keycloak/keycloak-user.interface';
import { KeycloakRealmRole } from '../../../models/keycloak/keycloak-realm-role.interface';
import {
  deleteUserSuccessful,
  loadKeycloakUser,
  loadKeycloakUserFail,
  loadKeycloakUsers,
  loadKeycloakUsersFail,
  loadKeycloakUsersSuccessful,
  loadKeycloakUserSuccessful,
  loadRealmRoles,
  loadRealmRolesFail,
  loadRealmRolesSuccessful,
} from './keycloak.actions';
import { KeycloakRealmRoleData } from '../../../models/keycloak/keycloak-realm-role.model';

export const keyCloakAdapter = createEntityAdapter<KeycloakUser>({
  selectId: user => user.id!,
});

export interface KeycloakState extends EntityState<KeycloakUser> {
  loading: boolean;
  error: HttpError | undefined;
  keycloakRealmRoles?: KeycloakRealmRoleData[];
}

export const initialState: KeycloakState = keyCloakAdapter.getInitialState({ loading: false, error: undefined });

export const keycloakReducer = createReducer(
  initialState,
  setLoadingOn(loadKeycloakUser, loadKeycloakUsers, loadRealmRoles),
  unsetLoadingAndErrorOn(
    deleteUserSuccessful,
    loadKeycloakUserSuccessful,
    loadKeycloakUsersSuccessful,
    loadRealmRolesSuccessful
  ),
  setErrorOn(loadKeycloakUserFail, loadKeycloakUsersFail, loadRealmRolesFail),
  on(loadKeycloakUsersSuccessful, (state, action): KeycloakState => {
    const data = action.payload.list as KeycloakUser[];
    return keyCloakAdapter.upsertMany(data, state);
  }),
  on(loadKeycloakUserSuccessful, (state, action): KeycloakState => {
    const data = action.payload.user as KeycloakUser;
    return keyCloakAdapter.upsertOne(data, state);
  }),
  on(loadRealmRolesSuccessful, (state, action): KeycloakState => {
    const roles = {
      ...action.payload.roles,
    };

    return {
      ...state,
      keycloakRealmRoles: roles ? (Object.values(roles) as KeycloakRealmRole[]) : [],
    };
  }),
  on(deleteUserSuccessful, (state, action): KeycloakState => {
    return keyCloakAdapter.removeOne(action.payload.userId, state);
  })
);
