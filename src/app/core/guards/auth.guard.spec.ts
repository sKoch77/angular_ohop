import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { KeycloakService } from '../../services/keycloak/keycloak.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  let keycloakService: jasmine.SpyObj<KeycloakService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    keycloakService = jasmine.createSpyObj<KeycloakService>('KeycloakService', ['init', 'ensureValidToken'], {
      isInitialized: true,
    });
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        { provide: KeycloakService, useValue: keycloakService },
        { provide: Router, useValue: router },
      ],
    });
  });

  function runGuard() {
    return TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
  }

  it('should allow navigation when a valid token is available', async () => {
    keycloakService.ensureValidToken.and.resolveTo(true);

    expect(await runGuard()).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should redirect to the login page when no valid token can be obtained', async () => {
    keycloakService.ensureValidToken.and.resolveTo(false);

    expect(await runGuard()).toBeFalse();
    expect(router.navigate).toHaveBeenCalledOnceWith(['/login']);
  });

  it('should initialize keycloak before checking the token', async () => {
    (Object.getOwnPropertyDescriptor(keycloakService, 'isInitialized')?.get as jasmine.Spy).and.returnValue(false);
    keycloakService.init.and.resolveTo();
    keycloakService.ensureValidToken.and.resolveTo(true);

    await runGuard();

    expect(keycloakService.init).toHaveBeenCalledBefore(keycloakService.ensureValidToken);
  });
});
