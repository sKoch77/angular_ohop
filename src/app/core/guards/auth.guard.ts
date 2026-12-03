import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { KeycloakService } from '../../services/keycloak/keycloak.service';

export const authGuard: CanActivateFn = async () => {
  const oauthService = inject(KeycloakService);
  const router = inject(Router);

  // Warten bis Keycloak initialisiert ist
  if (!oauthService.isInitialized) {
    await oauthService.init();
  }

  // Prüfen ob Benutzer eingeloggt ist, abgelaufenes Token wird dabei erneuert
  if (!(await oauthService.ensureValidToken())) {
    router.navigate(['/login']);
    return false;
  }

  return true;
};
