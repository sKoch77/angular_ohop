import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { catchError, defer, Observable, switchMap, throwError } from 'rxjs';
import { KeycloakService } from '../../services/keycloak/keycloak.service';
import { environment } from '../../../environments/environment';

// -1 erzwingt bei keycloak-js eine Erneuerung, auch wenn das Token noch gültig erscheint
const FORCE_TOKEN_REFRESH = -1;

function toOrigin(url: string): string | undefined {
  try {
    return new URL(url, window.location.origin).origin;
  } catch {
    return undefined;
  }
}

@Injectable()
export class HttpTokenInterceptor implements HttpInterceptor {
  private oauthService = inject(KeycloakService);

  // Das Token wird nur an das eigene Backend und an Keycloak gesendet, nie an Dritte
  private readonly trustedOrigins = [environment.dataServerBaseURL, environment.keycloak.baseUrl].map(toOrigin);

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Nicht eingeloggt oder fremdes Ziel, Request ohne Token durchführen
    if (!this.oauthService.isLoggedIn() || !this.isTrustedUrl(request.url)) {
      return next.handle(request);
    }

    // Token vor dem Request erneuern, falls es bald abläuft
    return this.updateToken(KeycloakService.MIN_TOKEN_VALIDITY_SECONDS).pipe(
      switchMap(() => next.handle(this.addToken(request))),
      catchError(error => {
        if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
          return throwError(() => error);
        }

        // Token vom Server abgelehnt - einmalig erneuern und Request wiederholen.
        // Fehler der Wiederholung werden unverändert an den Aufrufer weitergereicht.
        return this.updateToken(FORCE_TOKEN_REFRESH).pipe(switchMap(() => next.handle(this.addToken(request))));
      })
    );
  }

  private isTrustedUrl(url: string): boolean {
    const origin = toOrigin(url);
    return !!origin && this.trustedOrigins.includes(origin);
  }

  private updateToken(minValidity: number): Observable<boolean> {
    return defer(() => this.oauthService.keycloak.updateToken(minValidity)).pipe(
      catchError(refreshError => {
        // Refresh fehlgeschlagen (z.B. Session abgelaufen) - Benutzer ausloggen
        this.oauthService.logout();
        return throwError(() => refreshError);
      })
    );
  }

  private addToken(request: HttpRequest<unknown>): HttpRequest<unknown> {
    const token = this.oauthService.keycloak.token;
    return token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request;
  }
}
