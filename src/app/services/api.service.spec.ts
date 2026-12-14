import { HttpHeaders, HttpParams, provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, Observable, of } from 'rxjs';
import { ConfigurationsFacade } from '../core/facades/configurations.facade';
import { ApiService } from './api.service';

describe('ApiService', () => {
  let service: ApiService;
  let httpTestingController: HttpTestingController;

  function setup(baseURL$: Observable<string | undefined>): void {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: ConfigurationsFacade, useValue: { baseURL$ } },
      ],
    });

    service = TestBed.inject(ApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  }

  afterEach(() => httpTestingController.verify());

  describe('with configured base url', () => {
    beforeEach(() => setup(of('http://api')));

    it('should prefix the path with the base url', async () => {
      expect(await firstValueFrom(service.constructUrlForPath('/races'))).toBe('http://api/races');
    });

    it('should add a missing leading slash to the path', async () => {
      expect(await firstValueFrom(service.constructUrlForPath('races'))).toBe('http://api/races');
    });

    it('should send GET requests with json headers and return the response', async () => {
      const response = firstValueFrom(service.get<{ id: string }>('/races'));

      const request = httpTestingController.expectOne('http://api/races');
      expect(request.request.method).toBe('GET');
      expect(request.request.headers.get('content-type')).toBe('application/json');
      expect(request.request.headers.get('Accept')).toBe('application/json');
      request.flush({ id: 'race-1' });

      expect(await response).toEqual({ id: 'race-1' });
    });

    it('should pass query params to the request', () => {
      service.get('/registrations', { params: new HttpParams().set('user-id', 'user-1') }).subscribe();

      const request = httpTestingController.expectOne(req => req.url === 'http://api/registrations');
      expect(request.request.params.get('user-id')).toBe('user-1');
      request.flush([]);
    });

    it('should replace the default headers with explicitly given headers', () => {
      service.get('/races', { headers: new HttpHeaders({ Accept: 'text/plain' }) }).subscribe();

      const request = httpTestingController.expectOne('http://api/races');
      expect(request.request.headers.get('Accept')).toBe('text/plain');
      expect(request.request.headers.has('content-type')).toBeFalse();
      request.flush('');
    });

    it('should send POST requests with the given body', () => {
      service.post('/races', { year: 2026 }).subscribe();

      const request = httpTestingController.expectOne('http://api/races');
      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual({ year: 2026 });
      expect(request.request.headers.get('content-type')).toBe('application/json');
      request.flush({});
    });

    it('should send PUT requests with the given body', () => {
      service.put('/races/race-1', { year: 2026 }).subscribe();

      const request = httpTestingController.expectOne('http://api/races/race-1');
      expect(request.request.method).toBe('PUT');
      expect(request.request.body).toEqual({ year: 2026 });
      request.flush({});
    });

    it('should send PATCH requests with the given body', () => {
      service.patch('/races/race-1', { status: 'FINISHED' }).subscribe();

      const request = httpTestingController.expectOne('http://api/races/race-1');
      expect(request.request.method).toBe('PATCH');
      expect(request.request.body).toEqual({ status: 'FINISHED' });
      request.flush({});
    });

    it('should send an empty object as body when no body is given', () => {
      service.post('/races').subscribe();

      const request = httpTestingController.expectOne('http://api/races');
      expect(request.request.body).toEqual({});
      request.flush({});
    });

    it('should send DELETE requests', () => {
      service.delete('/races/race-1').subscribe();

      const request = httpTestingController.expectOne('http://api/races/race-1');
      expect(request.request.method).toBe('DELETE');
      request.flush('race-1');
    });

    it('should send OPTIONS requests', () => {
      service.options('/races').subscribe();

      const request = httpTestingController.expectOne('http://api/races');
      expect(request.request.method).toBe('OPTIONS');
      request.flush({});
    });

    it('should not send a request before subscription', () => {
      service.get('/races');

      httpTestingController.expectNone('http://api/races');
    });
  });

  describe('without configured base url', () => {
    beforeEach(() => setup(of(undefined)));

    it('should use the path relative to the application', async () => {
      expect(await firstValueFrom(service.constructUrlForPath('/races'))).toBe('/races');
    });
  });
});
