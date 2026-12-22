import { DestroyRef, Injectable, inject } from '@angular/core';
import Keycloak from 'keycloak-js';
import { User } from '../../models/users/users.model';
import { firstValueFrom, forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ssoLoginSuccessful } from '../../store/core/core';
import { CoreState } from '../../store/core/core/core.reducer';
import { Store } from '@ngrx/store';
import { KeycloakUserMapper } from '../../models/keycloak/keycloak-user.mapper';
import { KeycloakUser } from '../../models/keycloak/keycloak-user.interface';
import { KeycloakUserData } from '../../models/keycloak/keycloak-user.model';
import { KeycloakRealmRoleData } from '../../models/keycloak/keycloak-realm-role.model';
import { KeycloakRealmRoleMapper } from '../../models/keycloak/keycloak-realm-role.mapper';
import { KeycloakRealmRole } from '../../models/keycloak/keycloak-realm-role.interface';
import { ConfigurationsFacade } from '../../core/facades/configurations.facade';
import { KeycloakData } from '../../models/configurations/keycloak/keycloak.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root',
})
export class KeycloakService {
  private store = inject<Store<{ core: CoreState }>>(Store);
  private configurationsFacade = inject(ConfigurationsFacade);
  private destroyRef = inject(DestroyRef);
  private httpClient = inject(HttpClient);

  /** Puffer in Sekunden, ab dem ein bald ablaufendes Token erneuert wird */
  static readonly MIN_TOKEN_VALIDITY_SECONDS = 30;

  private _keycloak: Keycloak | undefined;
  private _profile!: User;
  private keyCloakConfig!: KeycloakData;
  private initialized = false;
  private initPromise: Promise<void> | null = null;

  constructor() {
    // Initialisiere mit environment-Werten
    this.keyCloakConfig = environment.keycloak;
  }

  get keycloak(): Keycloak {
    if (!this._keycloak) {
      this._keycloak = new Keycloak({
        url: this.keyCloakConfig.baseUrl,
        clientId: this.keyCloakConfig.client,
        realm: this.keyCloakConfig.realm,
      });
    }
    return this._keycloak;
  }

  /** Base URL of the Keycloak Admin REST API for the realm the user is logged in to */
  private get adminRealmUrl(): string {
    const realm = this.keycloak.realm ?? this.keyCloakConfig.realm;
    return `${this.keycloak.authServerUrl}/admin/realms/${encodeURIComponent(realm)}`;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  get profile(): User {
    return this._profile;
  }

  configureKeycloak() {
    this.configurationsFacade.keycloakData$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(keycloakData => {
      if (keycloakData) {
        this.keyCloakConfig = keycloakData;
      }
    });
  }

  async init() {
    // Wenn bereits initialisiert, direkt zurückkehren
    if (this.initialized) {
      return;
    }

    // Wenn bereits eine Initialisierung läuft, auf diese warten
    if (this.initPromise) {
      return this.initPromise;
    }

    // Neue Initialisierung starten
    this.initPromise = (async () => {
      this.configureKeycloak();
      // keycloak-js erneuert Tokens nicht selbstständig. Muss vor init() gesetzt sein,
      // damit der Timer bereits für das erste Token geplant wird.
      this.keycloak.onTokenExpired = () => {
        this.keycloak.updateToken(KeycloakService.MIN_TOKEN_VALIDITY_SECONDS).catch(() => {
          // Session abgelaufen - der nächste Request bzw. authGuard leitet zum Login
        });
      };
      const authenticated: boolean = await this.keycloak.init({
        onLoad: 'check-sso',
        checkLoginIframe: false,
        pkceMethod: this.keyCloakConfig.pkceMethod ? this.keyCloakConfig.pkceMethod : undefined,
        redirectUri: this.keyCloakConfig.redirectUri,
        silentCheckSsoRedirectUri: this.keyCloakConfig.silentRefreshRedirectUri,
      });

      this.initialized = true;

      if (authenticated) {
        this._profile = (await this.keycloak.loadUserProfile()) as User;

        // Add role information to the user profile
        if (this.keycloak.tokenParsed) {
          // Get realm roles
          const realmRoles = this.keycloak.tokenParsed.realm_access?.roles || [];

          realmRoles.forEach((role: string) => {
            if (role === 'admin') {
              this._profile.isAdmin = true;
            }
            if (role === 'member') {
              this._profile.isMember = true;
            }
          });
        }
        this.store.dispatch(ssoLoginSuccessful({ user: this._profile }));
      }
    })();

    return this.initPromise;
  }

  isLoggedIn(): boolean {
    if (!this.initialized || !this._keycloak) {
      return false;
    }
    return !!this.keycloak.token;
  }

  /** Checks whether the access token contains at least one of the given realm roles */
  hasAnyRealmRole(roles: string[]): boolean {
    const realmRoles = this.isLoggedIn() ? (this.keycloak.tokenParsed?.realm_access?.roles ?? []) : [];
    return roles.some(role => realmRoles.includes(role));
  }

  /**
   * Stellt ein gültiges Access Token sicher und erneuert es bei Bedarf über das Refresh Token.
   * @returns false, wenn der Benutzer nicht eingeloggt ist oder die Erneuerung fehlschlägt
   */
  async ensureValidToken(): Promise<boolean> {
    if (!this.isLoggedIn()) {
      return false;
    }
    try {
      await this.keycloak.updateToken(KeycloakService.MIN_TOKEN_VALIDITY_SECONDS);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Starts the login flow. The login page uses the language selected in the app: keycloak-js sends it as
   * `ui_locales` (e.g. `de_DE` → `de-DE`), which Keycloak maps to the best matching realm locale.
   */
  async login() {
    const { selectedLanguage } = await firstValueFrom(this.configurationsFacade.configurations$);
    return this.keycloak.login({ locale: selectedLanguage.id.replace('_', '-') });
  }

  logout() {
    return this.keycloak.logout();
  }

  getAllUsers(): Observable<KeycloakUser[]> {
    return this.httpClient
      .get<KeycloakUserData[]>(`${this.adminRealmUrl}/users`, {
        headers: {
          Authorization: `Bearer ${this.keycloak.token}`,
          'Content-Type': 'application/json',
        },
      })
      .pipe(
        switchMap(users => {
          // Fetch realm roles for each user
          const userObservables = users.map(user => {
            return this.httpClient
              .get<KeycloakRealmRoleData[]>(`${this.adminRealmUrl}/users/${user.id}/role-mappings/realm`, {
                headers: {
                  Authorization: `Bearer ${this.keycloak.token}`,
                  'Content-Type': 'application/json',
                },
              })
              .pipe(map(roles => KeycloakUserMapper.mapKeycloakUserData(user, roles)));
          });

          return userObservables.length ? forkJoin(userObservables) : of([]);
        })
      );
  }

  getUserById(userId: string): Observable<KeycloakUser> {
    const userUrl = `${this.adminRealmUrl}/users/${userId}`;

    return this.httpClient
      .get<KeycloakUserData>(userUrl, {
        headers: {
          Authorization: `Bearer ${this.keycloak.token}`,
          'Content-Type': 'application/json',
        },
      })
      .pipe(
        switchMap(user => {
          return this.httpClient
            .get<KeycloakRealmRoleData[]>(`${this.adminRealmUrl}/users/${userId}/role-mappings/realm`, {
              headers: {
                Authorization: `Bearer ${this.keycloak.token}`,
                'Content-Type': 'application/json',
              },
            })
            .pipe(map(roles => KeycloakUserMapper.mapKeycloakUserData(user, roles)));
        })
      );
  }

  getRealmRoles(): Observable<KeycloakRealmRole[]> {
    const rolesUrl = `${this.adminRealmUrl}/roles`;

    return this.httpClient
      .get<KeycloakRealmRoleData[]>(rolesUrl, {
        headers: {
          Authorization: `Bearer ${this.keycloak.token}`,
          'Content-Type': 'application/json',
        },
      })
      .pipe(map(roles => KeycloakRealmRoleMapper.fromKeycloakRealmData(roles)));
  }

  unassignRealmRole(userId: string, roles: KeycloakRealmRole[]) {
    const roleUrl = `${this.adminRealmUrl}/users/${userId}/role-mappings/realm`;
    return this.httpClient.delete<void>(`${roleUrl}`, {
      headers: {
        Authorization: `Bearer ${this.keycloak.token}`,
        'Content-Type': 'application/json',
      },
      body: roles,
    });
  }

  assignRealmRole(userId: string, roles: KeycloakRealmRole[]) {
    const roleUrl = `${this.adminRealmUrl}/users/${userId}/role-mappings/realm`;
    return this.httpClient.post<void>(`${roleUrl}`, roles, {
      headers: {
        Authorization: `Bearer ${this.keycloak.token}`,
        'Content-Type': 'application/json',
      },
    });
  }

  deleteUser(id: string): Observable<void> {
    const userUrl = `${this.adminRealmUrl}/users/${id}`;

    return this.httpClient.delete<void>(userUrl, {
      headers: {
        Authorization: `Bearer ${this.keycloak.token}`,
        'Content-Type': 'application/json',
      },
    });
  }
}
