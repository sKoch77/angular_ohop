import {
  HTTP_INTERCEPTORS,
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  provideHttpClient,
  withInterceptorsFromDi,
  withXhr,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { fakeAsync, flushMicrotasks, TestBed } from '@angular/core/testing';
import Keycloak from 'keycloak-js';
import { environment } from '../../../environments/environment';
import { KeycloakService } from '../../services/keycloak/keycloak.service';
import { HttpTokenInterceptor } from './http-token.interceptor';

describe('HttpTokenInterceptor', () => {
  const url = `${environment.dataServerBaseURL}/races`;
  const unauthorized = { status: 401, statusText: 'Unauthorized' };

  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;
  let keycloakService: jasmine.SpyObj<KeycloakService>;
  let keycloak: { token: string | undefined; updateToken: jasmine.Spy<(minValidity: number) => Promise<boolean>> };

  beforeEach(() => {
    keycloak = { token: 'old-token', updateToken: jasmine.createSpy('updateToken').and.resolveTo(false) };
    keycloakService = jasmine.createSpyObj<KeycloakService>('KeycloakService', ['isLoggedIn', 'logout'], {
      keycloak: keycloak as unknown as Keycloak,
    });
    keycloakService.isLoggedIn.and.returnValue(true);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: HTTP_INTERCEPTORS, useClass: HttpTokenInterceptor, multi: true },
        { provide: KeycloakService, useValue: keycloakService },
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  function refreshTokenTo(token: string): void {
    keycloak.updateToken.and.callFake(async () => {
      keycloak.token = token;
      return true;
    });
  }

  it('should send the request without token and without refresh when the user is not logged in', () => {
    keycloakService.isLoggedIn.and.returnValue(false);

    httpClient.get(url).subscribe();

    const request = httpTestingController.expectOne(url);
    expect(request.request.headers.has('Authorization')).toBeFalse();
    expect(keycloak.updateToken).not.toHaveBeenCalled();
    request.flush({});
  });

  it('should add the bearer token when the user is logged in', fakeAsync(() => {
    httpClient.get(url).subscribe();
    flushMicrotasks();

    const request = httpTestingController.expectOne(url);
    expect(request.request.headers.get('Authorization')).toBe('Bearer old-token');
    request.flush({});
  }));

  it('should add the bearer token to requests to keycloak', fakeAsync(() => {
    const keycloakUrl = `${environment.keycloak.baseUrl}/admin/realms/realm/users`;

    httpClient.get(keycloakUrl).subscribe();
    flushMicrotasks();

    const request = httpTestingController.expectOne(keycloakUrl);
    expect(request.request.headers.get('Authorization')).toBe('Bearer old-token');
    request.flush([]);
  }));

  it('should not send the token to other hosts', () => {
    const thirdPartyUrl = 'https://third-party.example.com/data';

    httpClient.get(thirdPartyUrl).subscribe();

    const request = httpTestingController.expectOne(thirdPartyUrl);
    expect(request.request.headers.has('Authorization')).toBeFalse();
    expect(keycloak.updateToken).not.toHaveBeenCalled();
    request.flush({});
  });

  it('should refresh an expiring token before sending the request', fakeAsync(() => {
    refreshTokenTo('new-token');

    httpClient.get(url).subscribe();
    expect(keycloak.updateToken).toHaveBeenCalledOnceWith(KeycloakService.MIN_TOKEN_VALIDITY_SECONDS);
    httpTestingController.expectNone(url);
    flushMicrotasks();

    httpTestingController.expectOne(url).flush({});
    expect(keycloak.updateToken).toHaveBeenCalledTimes(1);
  }));

  it('should send the refreshed token', fakeAsync(() => {
    refreshTokenTo('new-token');

    httpClient.get(url).subscribe();
    flushMicrotasks();

    const request = httpTestingController.expectOne(url);
    expect(request.request.headers.get('Authorization')).toBe('Bearer new-token');
    request.flush({});
  }));

  it('should keep the existing request headers', fakeAsync(() => {
    httpClient.get(url, { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }).subscribe();
    flushMicrotasks();

    const request = httpTestingController.expectOne(url);
    expect(request.request.headers.get('Content-Type')).toBe('application/json');
    expect(request.request.headers.get('Authorization')).toBe('Bearer old-token');
    request.flush({});
  }));

  it('should log out and not send the request when the token refresh before the request fails', fakeAsync(() => {
    const refreshError = new Error('refresh failed');
    keycloak.updateToken.and.rejectWith(refreshError);
    let error: unknown;

    httpClient.get(url).subscribe({ error: e => (error = e) });
    flushMicrotasks();

    httpTestingController.expectNone(url);
    expect(keycloakService.logout).toHaveBeenCalledTimes(1);
    expect(error).toBe(refreshError);
  }));

  it('should pass errors other than 401 through without retrying the request', fakeAsync(() => {
    let error: HttpErrorResponse | undefined;

    httpClient.get(url).subscribe({ error: (e: HttpErrorResponse) => (error = e) });
    flushMicrotasks();
    httpTestingController.expectOne(url).flush(null, { status: 500, statusText: 'Server Error' });
    flushMicrotasks();

    expect(error?.status).toBe(500);
    expect(keycloak.updateToken).toHaveBeenCalledTimes(1);
    expect(keycloakService.logout).not.toHaveBeenCalled();
  }));

  it('should pass 401 through without refreshing the token when the user is not logged in', () => {
    keycloakService.isLoggedIn.and.returnValue(false);
    let error: HttpErrorResponse | undefined;

    httpClient.get(url).subscribe({ error: (e: HttpErrorResponse) => (error = e) });
    httpTestingController.expectOne(url).flush(null, unauthorized);

    expect(error?.status).toBe(401);
    expect(keycloak.updateToken).not.toHaveBeenCalled();
  });

  it('should force a token refresh on 401 and retry the request with the new token', fakeAsync(() => {
    let response: unknown;

    httpClient.get(url).subscribe(r => (response = r));
    flushMicrotasks();
    refreshTokenTo('new-token');
    httpTestingController.expectOne(url).flush(null, unauthorized);
    flushMicrotasks();

    const retry = httpTestingController.expectOne(url);
    expect(keycloak.updateToken).toHaveBeenCalledWith(-1);
    expect(retry.request.headers.get('Authorization')).toBe('Bearer new-token');
    retry.flush({ id: 1 });

    expect(response).toEqual({ id: 1 });
    expect(keycloakService.logout).not.toHaveBeenCalled();
  }));

  it('should log out and propagate the refresh error when the token refresh after 401 fails', fakeAsync(() => {
    const refreshError = new Error('refresh failed');
    let error: unknown;

    httpClient.get(url).subscribe({ error: e => (error = e) });
    flushMicrotasks();
    keycloak.updateToken.and.rejectWith(refreshError);
    httpTestingController.expectOne(url).flush(null, unauthorized);
    flushMicrotasks();

    httpTestingController.expectNone(url);
    expect(keycloakService.logout).toHaveBeenCalledTimes(1);
    expect(error).toBe(refreshError);
  }));

  it('should pass errors of the retried request through without logging out', fakeAsync(() => {
    let error: HttpErrorResponse | undefined;

    httpClient.get(url).subscribe({ error: (e: HttpErrorResponse) => (error = e) });
    flushMicrotasks();
    httpTestingController.expectOne(url).flush(null, unauthorized);
    flushMicrotasks();
    httpTestingController.expectOne(url).flush(null, { status: 500, statusText: 'Server Error' });
    flushMicrotasks();

    expect(error?.status).toBe(500);
    expect(keycloakService.logout).not.toHaveBeenCalled();
  }));

  it('should not retry more than once when the retried request returns 401 again', fakeAsync(() => {
    let error: HttpErrorResponse | undefined;

    httpClient.get(url).subscribe({ error: (e: HttpErrorResponse) => (error = e) });
    flushMicrotasks();
    httpTestingController.expectOne(url).flush(null, unauthorized);
    flushMicrotasks();
    httpTestingController.expectOne(url).flush(null, unauthorized);
    flushMicrotasks();

    httpTestingController.expectNone(url);
    expect(error?.status).toBe(401);
    expect(keycloak.updateToken).toHaveBeenCalledTimes(2);
  }));
});
