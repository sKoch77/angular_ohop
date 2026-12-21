import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { CoreState } from '../../store/core/core/core.reducer';
import { getUser, ssoLoginSuccessful, logout } from '../../store/core/core';
import { User } from '../../models/users/users.model';
import { Observable } from 'rxjs';
import { KeycloakUser } from '../../models/keycloak/keycloak-user.interface';
import { KeycloakRealmRole } from '../../models/keycloak/keycloak-realm-role.interface';
import {
  deleteUser,
  loadKeycloakUsers,
  sendGDPREmail,
  updateUserRealmRoles,
} from '../../store/core/keycloak/keycloak.actions';
import { getAllKeycloakUsers, getKeycloakRealmRoles } from '../../store/core/keycloak/keycloak.selectors';
import { KeycloakState } from '../../store/core/keycloak/keycloak.reducer';
import { KeycloakService } from '../../services/keycloak/keycloak.service';

@Injectable({ providedIn: 'root' })
export class AuthFacade {
  private store = inject<Store<{ core: CoreState; keycloak: KeycloakState }>>(Store);
  private keycloakService = inject(KeycloakService);

  async initKeycloak() {
    await this.keycloakService.init();
  }

  user$ = this.store.pipe(select(getUser));

  /**
   * Startet den Login Flow (OAuth PKCE)
   */
  loginUser() {
    this.keycloakService.login();
  }

  setUser(user: User) {
    this.store.dispatch(ssoLoginSuccessful({ user: user }));
  }

  /**
   * Führt Logout durch
   */
  logoutUser() {
    this.keycloakService.logout();
    this.store.dispatch(logout());
  }

  /**
   * Gibt das aktuelle Access Token zurück
   */
  getAccessToken(): string | undefined {
    return this.keycloakService.keycloak.token;
  }

  /**
   * Prüft, ob Benutzer eingeloggt ist
   */
  isAuthenticated(): boolean {
    return this.keycloakService.isLoggedIn();
  }

  loadKeycloakUsers() {
    return this.store.dispatch(loadKeycloakUsers());
  }

  getAllUsers(): Observable<KeycloakUser[]> {
    return this.store.pipe(select(getAllKeycloakUsers));
  }

  getAllRealmRoles(): Observable<KeycloakRealmRole[] | undefined> {
    return this.store.pipe(select(getKeycloakRealmRoles));
  }

  deleteUser(id: string) {
    this.store.dispatch(deleteUser({ userId: id }));
  }

  updateUserRole(userId: string, assign: KeycloakRealmRole[], unassign: KeycloakRealmRole[]) {
    this.store.dispatch(updateUserRealmRoles({ userId, assign, unassign }));
  }

  sendGDPREmail(user: KeycloakUser) {
    this.store.dispatch(sendGDPREmail({ user }));
  }
}
