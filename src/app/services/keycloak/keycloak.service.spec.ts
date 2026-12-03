import { HttpClient } from '@angular/common/http';
import { fakeAsync, flushMicrotasks, TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import Keycloak, { KeycloakInitOptions, KeycloakProfile, KeycloakTokenParsed } from 'keycloak-js';
import { Observable, of } from 'rxjs';
import { ConfigurationsFacade } from '../../core/facades/configurations.facade';
import { KeycloakData } from '../../models/configurations/keycloak/keycloak.interface';
import { ssoLoginSuccessful } from '../../store/core/core';
import { KeycloakService } from './keycloak.service';

describe('KeycloakService', () => {
  const profile: KeycloakProfile = { id: 'user-1', username: 'max', firstName: 'Max', email: 'max@example.com' };

  let service: KeycloakService;
  let store: MockStore;
  let configurationsFacade: { keycloakData$: Observable<KeycloakData | undefined> };
  let keycloak: {
    init: jasmine.Spy<(options: KeycloakInitOptions) => Promise<boolean>>;
    updateToken: jasmine.Spy<(minValidity: number) => Promise<boolean>>;
    loadUserProfile: jasmine.Spy<() => Promise<KeycloakProfile>>;
    onTokenExpired?: () => void;
    token?: string;
    tokenParsed?: KeycloakTokenParsed;
  };

  beforeEach(() => {
    keycloak = {
      init: jasmine.createSpy('init').and.resolveTo(false),
      updateToken: jasmine.createSpy('updateToken').and.resolveTo(true),
      loadUserProfile: jasmine.createSpy('loadUserProfile').and.callFake(async () => ({ ...profile })),
    };
    configurationsFacade = { keycloakData$: of(undefined) };

    TestBed.configureTestingModule({
      providers: [
        provideMockStore(),
        { provide: ConfigurationsFacade, useValue: configurationsFacade },
        { provide: HttpClient, useValue: {} },
      ],
    });

    service = TestBed.inject(KeycloakService);
    store = TestBed.inject(MockStore);
    // replaces the lazily created keycloak-js instance, so no real Keycloak server is contacted
    (service as unknown as { _keycloak: Keycloak })._keycloak = keycloak as unknown as Keycloak;
  });

  function logInWithRoles(roles: string[]): void {
    keycloak.init.and.resolveTo(true);
    keycloak.token = 'access-token';
    keycloak.tokenParsed = { realm_access: { roles } };
  }

  describe('init', () => {
    it('should register the background token refresh before initializing keycloak', async () => {
      let handlerAtInit: (() => void) | undefined;
      keycloak.init.and.callFake(async () => {
        handlerAtInit = keycloak.onTokenExpired;
        return false;
      });

      await service.init();
      handlerAtInit?.();

      expect(handlerAtInit).toBeDefined();
      expect(keycloak.updateToken).toHaveBeenCalledOnceWith(KeycloakService.MIN_TOKEN_VALIDITY_SECONDS);
    });

    it('should handle a failed background token refresh', fakeAsync(() => {
      keycloak.updateToken.and.rejectWith(new Error('refresh failed'));
      service.init();
      flushMicrotasks();

      keycloak.onTokenExpired?.();

      // fakeAsync rethrows unhandled promise rejections when flushing the microtask queue
      expect(() => flushMicrotasks()).not.toThrow();
      expect(keycloak.updateToken).toHaveBeenCalledTimes(1);
    }));

    it('should initialize keycloak with the configured redirect uris', async () => {
      const config: KeycloakData = {
        baseUrl: 'http://keycloak',
        realm: 'realm',
        client: 'client',
        pkceMethod: 'S256',
        redirectUri: 'http://app',
        silentRefreshRedirectUri: 'http://app/silent-refresh.html',
      };
      configurationsFacade.keycloakData$ = of(config);

      await service.init();

      expect(keycloak.init).toHaveBeenCalledOnceWith({
        onLoad: 'check-sso',
        checkLoginIframe: false,
        pkceMethod: 'S256',
        redirectUri: 'http://app',
        silentCheckSsoRedirectUri: 'http://app/silent-refresh.html',
      });
    });

    it('should not pass a pkce method to keycloak when pkce is disabled', async () => {
      await service.init();

      expect(keycloak.init.calls.mostRecent().args[0].pkceMethod).toBeUndefined();
    });

    it('should initialize keycloak only once for concurrent and repeated calls', async () => {
      await Promise.all([service.init(), service.init()]);
      await service.init();

      expect(keycloak.init).toHaveBeenCalledTimes(1);
      expect(service.isInitialized).toBeTrue();
    });

    it('should not load a profile when the user is not authenticated', async () => {
      const dispatch = spyOn(store, 'dispatch');

      await service.init();

      expect(service.isInitialized).toBeTrue();
      expect(keycloak.loadUserProfile).not.toHaveBeenCalled();
      expect(dispatch).not.toHaveBeenCalled();
    });

    it('should load the profile with the access token and dispatch the login of the authenticated user', async () => {
      logInWithRoles([]);
      const dispatch = spyOn(store, 'dispatch');

      await service.init();

      expect(service.profile).toEqual(jasmine.objectContaining({ ...profile, token: 'access-token' }));
      expect(dispatch).toHaveBeenCalledOnceWith(ssoLoginSuccessful({ user: service.profile }));
    });

    it('should mark admins and members by their realm roles', async () => {
      logInWithRoles(['admin', 'member', 'offline_access']);

      await service.init();

      expect(service.profile.isAdmin).toBeTrue();
      expect(service.profile.isMember).toBeTrue();
    });

    it('should not mark users without admin or member role', async () => {
      logInWithRoles(['customer']);

      await service.init();

      expect(service.profile.isAdmin).toBeFalsy();
      expect(service.profile.isMember).toBeFalsy();
    });
  });

  describe('isLoggedIn', () => {
    it('should return false before keycloak is initialized', () => {
      keycloak.token = 'access-token';

      expect(service.isLoggedIn()).toBeFalse();
    });

    it('should return true when keycloak holds an access token', async () => {
      logInWithRoles([]);
      await service.init();

      expect(service.isLoggedIn()).toBeTrue();
    });

    it('should return false when keycloak holds no access token', async () => {
      await service.init();

      expect(service.isLoggedIn()).toBeFalse();
    });
  });

  describe('ensureValidToken', () => {
    it('should return false without refreshing when the user is not logged in', async () => {
      spyOn(service, 'isLoggedIn').and.returnValue(false);

      expect(await service.ensureValidToken()).toBeFalse();
      expect(keycloak.updateToken).not.toHaveBeenCalled();
    });

    it('should refresh an expiring token and return true', async () => {
      spyOn(service, 'isLoggedIn').and.returnValue(true);

      expect(await service.ensureValidToken()).toBeTrue();
      expect(keycloak.updateToken).toHaveBeenCalledOnceWith(KeycloakService.MIN_TOKEN_VALIDITY_SECONDS);
    });

    it('should return false when the token refresh fails', async () => {
      spyOn(service, 'isLoggedIn').and.returnValue(true);
      keycloak.updateToken.and.rejectWith(new Error('refresh failed'));

      expect(await service.ensureValidToken()).toBeFalse();
    });
  });
});
