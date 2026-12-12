import {
  deleteUserSuccessful,
  loadKeycloakUsersSuccessful,
  loadKeycloakUserSuccessful,
  loadRealmRolesSuccessful,
} from './keycloak.actions';
import { initialState, keycloakReducer } from './keycloak.reducer';
import { getAllKeycloakUsers, getKeycloakRealmRoles } from './keycloak.selectors';

describe('keycloakReducer and selectors', () => {
  it('should upsert users, store roles and remove a user', () => {
    const user = { id: '1', username: 'before' };
    const roles = [{ id: 'role-1', name: 'member' }];
    let state = keycloakReducer(initialState, loadKeycloakUsersSuccessful({ list: [user] }));
    state = keycloakReducer(state, loadKeycloakUserSuccessful({ user: { ...user, username: 'after' } }));
    state = keycloakReducer(state, loadRealmRolesSuccessful({ roles }));
    expect(getAllKeycloakUsers({ keycloak: state })).toEqual([{ ...user, username: 'after' }]);
    expect(getKeycloakRealmRoles({ keycloak: state })).toEqual(roles);

    state = keycloakReducer(state, deleteUserSuccessful({ userId: '1' }));
    expect(getAllKeycloakUsers({ keycloak: state })).toEqual([]);
  });
});
