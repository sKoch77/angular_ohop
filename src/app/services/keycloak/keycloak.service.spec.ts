import { HttpClient } from '@angular/common/http';
import { fakeAsync, flushMicrotasks, TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import Keycloak, { KeycloakInitOptions, KeycloakLoginOptions, KeycloakProfile, KeycloakTokenParsed } from 'keycloak-js';
import { Observable, of } from 'rxjs';
import { ConfigurationsFacade } from '../../core/facades/configurations.facade';
import { Language } from '../../models/configurations/configurations.model';
import { KeycloakData } from '../../models/configurations/keycloak/keycloak.interface';
import { ssoLoginSuccessful } from '../../store/core/core';
import { KeycloakService } from './keycloak.service';

describe('KeycloakService', () => {
  const profile: KeycloakProfile = { id: 'user-1', username: 'max', firstName: 'Max', email: 'max@example.com' };

  let service: KeycloakService;
  let store: MockStore;
  let httpClient: jasmine.SpyObj<HttpClient>;
  let configurationsFacade: {
    keycloakData$: Observable<KeycloakData | undefined>;
    configurations$: Observable<{ selectedLanguage: Language }>;
  };
  let keycloak: {
    init: jasmine.Spy<(options: KeycloakInitOptions) => Promise<boolean>>;
    login: jasmine.Spy<(options?: KeycloakLoginOptions) => Promise<void>>;
    updateToken: jasmine.Spy<(minValidity: number) => Promise<boolean>>;
    loadUserProfile: jasmine.Spy<() => Promise<KeycloakProfile>>;
    onTokenExpired?: () => void;
    token?: string;
    tokenParsed?: KeycloakTokenParsed;
    authServerUrl?: string;
    realm?: string;
  };

  beforeEach(() => {
    keycloak = {
      init: jasmine.createSpy('init').and.resolveTo(false),
      login: jasmine.createSpy('login').and.resolveTo(),
      updateToken: jasmine.createSpy('updateToken').and.resolveTo(true),
      loadUserProfile: jasmine.createSpy('loadUserProfile').and.callFake(async () => ({ ...profile })),
    };
    configurationsFacade = {
      keycloakData$: of(undefined),
      configurations$: of({ selectedLanguage: { id: 'de_DE', shortName: 'DE' } }),
    };
    httpClient = jasmine.createSpyObj<HttpClient>('HttpClient', ['get']);

    TestBed.configureTestingModule({
      providers: [
        provideMockStore(),
        { provide: ConfigurationsFacade, useValue: configurationsFacade },
        { provide: HttpClient, useValue: httpClient },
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

    it('should load the profile without the access token and dispatch the login of the authenticated user', async () => {
      logInWithRoles([]);
      const dispatch = spyOn(store, 'dispatch');

      await service.init();

      expect(service.profile).toEqual(jasmine.objectContaining({ ...profile }));
      expect(Object.keys(service.profile)).not.toContain('token');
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

  describe('login', () => {
    it('should open the login page in the language selected in the app', async () => {
      await service.login();

      expect(keycloak.login).toHaveBeenCalledOnceWith({ locale: 'de-DE' });
    });

    it('should follow a change of the selected language', async () => {
      configurationsFacade.configurations$ = of({ selectedLanguage: { id: 'en_US', shortName: 'EN' } });

      await service.login();

      expect(keycloak.login).toHaveBeenCalledOnceWith({ locale: 'en-US' });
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

  describe('hasAnyRealmRole', () => {
    it('should return true when the token contains one of the roles', async () => {
      logInWithRoles(['member']);
      await service.init();

      expect(service.hasAnyRealmRole(['admin', 'member'])).toBeTrue();
    });

    it('should return false when the token contains none of the roles', async () => {
      logInWithRoles(['member']);
      await service.init();

      expect(service.hasAnyRealmRole(['admin'])).toBeFalse();
    });

    it('should return false when the user is not logged in', async () => {
      keycloak.tokenParsed = { realm_access: { roles: ['admin'] } };
      await service.init();

      expect(service.hasAnyRealmRole(['admin'])).toBeFalse();
    });
  });

  describe('admin api', () => {
    it('should call the admin api of the realm the user is logged in to', () => {
      keycloak.authServerUrl = 'http://keycloak';
      keycloak.realm = 'event realm';
      httpClient.get.and.returnValue(of([]));

      service.getRealmRoles().subscribe();

      expect(httpClient.get).toHaveBeenCalledOnceWith(
        'http://keycloak/admin/realms/event%20realm/roles',
        jasmine.any(Object)
      );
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
