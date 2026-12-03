import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import Keycloak from 'keycloak-js';
import { of } from 'rxjs';
import { ConfigurationsFacade } from '../../core/facades/configurations.facade';
import { KeycloakService } from './keycloak.service';

describe('KeycloakService', () => {
  let service: KeycloakService;
  let keycloak: {
    init: jasmine.Spy<() => Promise<boolean>>;
    updateToken: jasmine.Spy<(minValidity: number) => Promise<boolean>>;
    onTokenExpired?: () => void;
  };

  beforeEach(() => {
    keycloak = {
      init: jasmine.createSpy('init').and.resolveTo(false),
      updateToken: jasmine.createSpy('updateToken').and.resolveTo(true),
    };

    TestBed.configureTestingModule({
      providers: [
        provideMockStore(),
        { provide: ConfigurationsFacade, useValue: { keycloakData$: of(undefined) } },
        { provide: HttpClient, useValue: {} },
      ],
    });

    service = TestBed.inject(KeycloakService);
    spyOnProperty(service, 'keycloak', 'get').and.returnValue(keycloak as unknown as Keycloak);
  });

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

    it('should ignore a failed background token refresh', async () => {
      keycloak.updateToken.and.rejectWith(new Error('refresh failed'));
      await service.init();

      expect(() => keycloak.onTokenExpired?.()).not.toThrow();
      await expectAsync(keycloak.updateToken.calls.mostRecent().returnValue).toBeRejected();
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
