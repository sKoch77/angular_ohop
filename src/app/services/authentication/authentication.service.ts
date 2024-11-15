import { Injectable } from '@angular/core';
import { from, Observable, of } from 'rxjs';
import { OAuthService } from 'angular-oauth2-oidc';
import { authCodeFlowConfig } from '../../utils/keycloak-config';
import { KeyCloak_UserProfile } from '../../models/users/identity_provider.interface';

/**
 * The Authentication Service is responsible for handling the authentication process.
 */
@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  constructor(private oauthService: OAuthService) {
    // SSO initialization
    // documentation github => angular-oauth2-oidc
    this.oauthService.configure(authCodeFlowConfig);
    this.oauthService.loadDiscoveryDocumentAndTryLogin();
  }

  loginSSO(): void {
    this.oauthService.initCodeFlow();
  }

  isLoggedIn(): boolean {
    return this.oauthService.hasValidAccessToken();
  }

  get accessToken(): Observable<string> {
    return of(this.oauthService.getAccessToken());
  }

  get identityClaims() {
    return of(this.oauthService.getIdentityClaims());
  }

  get userProfile(): Observable<KeyCloak_UserProfile> {
    return from(this.oauthService.loadUserProfile() as Promise<KeyCloak_UserProfile>);
  }
}
