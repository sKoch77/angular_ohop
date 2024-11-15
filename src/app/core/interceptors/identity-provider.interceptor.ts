import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { map, Observable } from 'rxjs';
import { getUserProfile } from '../../store/core/user';

@Injectable()
export class IdentityProviderInterceptor implements HttpInterceptor {
  constructor(private store: Store) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      map(event => {
        if (event instanceof HttpResponse && event.url?.includes('/token')) {
          this.store.dispatch(getUserProfile({ token: event.body['access_token'] }));
        }
        return event;
      })
    );
  }
}
