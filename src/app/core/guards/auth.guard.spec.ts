import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { KeycloakService } from '../../services/keycloak/keycloak.service';
import { authGuard, roleGuard } from './auth.guard';

describe('authGuard', () => {
  let keycloakService: jasmine.SpyObj<KeycloakService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    keycloakService = jasmine.createSpyObj<KeycloakService>(
      'KeycloakService',
      ['init', 'ensureValidToken', 'login', 'hasAnyRealmRole'],
      { isInitialized: true }
    );
    keycloakService.login.and.resolveTo();
    router = jasmine.createSpyObj<Router>('Router', ['navigate', 'createUrlTree']);

    TestBed.configureTestingModule({
      providers: [
        { provide: KeycloakService, useValue: keycloakService },
        { provide: Router, useValue: router },
      ],
    });
  });

  function runGuard(guard: CanActivateFn = authGuard) {
    return TestBed.runInInjectionContext(() => guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
  }

  it('should allow navigation when a valid token is available', async () => {
    keycloakService.ensureValidToken.and.resolveTo(true);

    expect(await runGuard()).toBeTrue();
    expect(keycloakService.login).not.toHaveBeenCalled();
  });

  it('should start the keycloak login when no valid token can be obtained', async () => {
    keycloakService.ensureValidToken.and.resolveTo(false);

    expect(await runGuard()).toBeFalse();
    expect(keycloakService.login).toHaveBeenCalledTimes(1);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should initialize keycloak before checking the token', async () => {
    (Object.getOwnPropertyDescriptor(keycloakService, 'isInitialized')?.get as jasmine.Spy).and.returnValue(false);
    keycloakService.init.and.resolveTo();
    keycloakService.ensureValidToken.and.resolveTo(true);

    await runGuard();

    expect(keycloakService.init).toHaveBeenCalledBefore(keycloakService.ensureValidToken);
  });

  describe('roleGuard', () => {
    const homeTree = {} as UrlTree;

    beforeEach(() => router.createUrlTree.and.returnValue(homeTree));

    it('should allow navigation for a user with one of the required roles', async () => {
      keycloakService.ensureValidToken.and.resolveTo(true);
      keycloakService.hasAnyRealmRole.and.returnValue(true);

      expect(await runGuard(roleGuard('admin', 'member'))).toBeTrue();
      expect(keycloakService.hasAnyRealmRole).toHaveBeenCalledOnceWith(['admin', 'member']);
    });

    it('should redirect a logged in user without the required role to the home page', async () => {
      keycloakService.ensureValidToken.and.resolveTo(true);
      keycloakService.hasAnyRealmRole.and.returnValue(false);

      expect(await runGuard(roleGuard('admin'))).toBe(homeTree);
      expect(router.createUrlTree).toHaveBeenCalledOnceWith(['/home']);
    });

    it('should start the keycloak login without checking the roles when the user is not logged in', async () => {
      keycloakService.ensureValidToken.and.resolveTo(false);

      expect(await runGuard(roleGuard('admin'))).toBeFalse();
      expect(keycloakService.login).toHaveBeenCalledTimes(1);
      expect(keycloakService.hasAnyRealmRole).not.toHaveBeenCalled();
    });
  });
});
