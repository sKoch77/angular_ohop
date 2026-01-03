import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpHeaders, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { catchError, from, Observable, switchMap, throwError } from 'rxjs';
import { KeycloakService } from '../../services/keycloak/keycloak.service';

@Injectable()
export class HttpTokenInterceptor implements HttpInterceptor {
  constructor(private oauthService: KeycloakService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Prüfen ob Benutzer eingeloggt ist
    if (!this.oauthService.isLoggedIn()) {
      // Nicht eingeloggt, Request ohne Token durchführen
      return next.handle(request);
    }

    const token = this.oauthService.keycloak.token;
    let authReq = request;

    if (token) {
      // Token zum Request hinzufügen
      authReq = request.clone({
        headers: new HttpHeaders({
          Authorization: `Bearer ${token}`,
        }),
      });
    }

    return next.handle(authReq).pipe(
      catchError(error => {
        if (error.status === 401) {
          // Token abgelaufen - versuche Refresh
          return from(this.oauthService.keycloak.updateToken(30)).pipe(
            switchMap(() => {
              // Neues Token holen
              const newToken = this.oauthService.keycloak.token;

              // Request mit neuem Token wiederholen
              const newAuthReq = request.clone({
                headers: new HttpHeaders({
                  Authorization: `Bearer ${newToken}`,
                }),
              });

              return next.handle(newAuthReq);
            }),
            catchError(refreshError => {
              // Refresh fehlgeschlagen - Benutzer ausloggen
              this.oauthService.logout();
              return throwError(() => refreshError);
            })
          );
        }

        // Andere Fehler durchreichen
        return throwError(() => error);
      })
    );
  }
}
