import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { KeycloakService } from '../../services/keycloak/keycloak.service';

async function ensureAuthenticated(keycloakService: KeycloakService): Promise<boolean> {
  // Warten bis Keycloak initialisiert ist
  if (!keycloakService.isInitialized) {
    await keycloakService.init();
  }

  // Prüfen ob Benutzer eingeloggt ist, abgelaufenes Token wird dabei erneuert
  if (!(await keycloakService.ensureValidToken())) {
    void keycloakService.login();
    return false;
  }

  return true;
}

export const authGuard: CanActivateFn = () => ensureAuthenticated(inject(KeycloakService));

/**
 * Erlaubt die Route nur Benutzern mit mindestens einer der angegebenen Realm-Rollen.
 * Ergänzt die Rollenprüfung des Backends, ersetzt sie aber nicht.
 */
export const roleGuard =
  (...roles: string[]): CanActivateFn =>
  async () => {
    const keycloakService = inject(KeycloakService);
    const router = inject(Router);

    if (!(await ensureAuthenticated(keycloakService))) {
      return false;
    }

    return keycloakService.hasAnyRealmRole(roles) || router.createUrlTree(['/home']);
  };
