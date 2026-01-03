import { createSelector } from '@ngrx/store';
import { keyCloakAdapter, KeycloakState } from './keycloak.reducer';

const getKeycloakState = (state: { keycloak: KeycloakState }) => {
  return state.keycloak;
};

export const { selectAll: getAllKeycloakUsers } = keyCloakAdapter.getSelectors(getKeycloakState);
export const getKeycloakRealmRoles = createSelector(
  getKeycloakState,
  (state: KeycloakState) => state.keycloakRealmRoles
);
