import { Injectable, inject } from '@angular/core';
import { combineLatest, concatMap, map, Observable, of } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { ConfigurationsFacade } from '../core/facades/configurations.facade';

/**
 * The Base Service Class handles the interaction with the REST API of concerning application.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private httpClient = inject(HttpClient);
  private configurationsFacade = inject(ConfigurationsFacade);

  static AUTHORIZATION_HEADER_KEY = 'Authorization';
  private baseURL$!: Observable<string>;

  constructor() {
    this.baseURL$ = this.configurationsFacade.baseURL$.pipe(map(url => (url ? url : '')));
  }

  private constructHeaders(): Observable<HttpHeaders> {
    return of(new HttpHeaders().set('content-type', 'application/json').set('Accept', 'application/json'));
  }

  private execute<T>(httpCall$: Observable<T>): Observable<T> {
    return httpCall$;
  }

  constructUrlForPath(path: string): Observable<string> {
    return this.baseURL$.pipe(map(baseURL => baseURL + (path.startsWith('/') ? path : '/' + path)));
  }

  get<T>(path: string, options?: { headers?: HttpHeaders; params?: HttpParams }): Observable<T> {
    return this.execute(
      combineLatest([this.constructHeaders(), this.constructUrlForPath(path)]).pipe(
        concatMap(([httpOptions, url]) => this.httpClient.get<T>(url, { headers: httpOptions, ...options }))
      )
    );
  }

  options<T>(path: string, options?: { headers?: HttpHeaders; params?: HttpParams }): Observable<T> {
    return this.execute(
      combineLatest([this.constructHeaders(), this.constructUrlForPath(path)]).pipe(
        concatMap(([httpOptions, url]) => this.httpClient.options<T>(url, { headers: httpOptions, ...options }))
      )
    );
  }

  put<T>(path: string, body = {}, options?: { headers?: HttpHeaders; params?: HttpParams }): Observable<T> {
    return this.execute(
      combineLatest([this.constructHeaders(), this.constructUrlForPath(path)]).pipe(
        concatMap(([httpOptions, url]) => this.httpClient.put<T>(url, body, { headers: httpOptions, ...options }))
      )
    );
  }

  patch<T>(path: string, body = {}, options?: { headers?: HttpHeaders; params?: HttpParams }): Observable<T> {
    return this.execute(
      combineLatest([this.constructHeaders(), this.constructUrlForPath(path)]).pipe(
        concatMap(([httpOptions, url]) => this.httpClient.patch<T>(url, body, { headers: httpOptions, ...options }))
      )
    );
  }

  post<T>(path: string, body = {}, options?: { headers?: HttpHeaders; params?: HttpParams }): Observable<T> {
    return this.execute(
      combineLatest([this.constructHeaders(), this.constructUrlForPath(path)]).pipe(
        concatMap(([httpOptions, url]) => this.httpClient.post<T>(url, body, { headers: httpOptions, ...options }))
      )
    );
  }

  delete<T>(path: string, options?: { headers?: HttpHeaders; params?: HttpParams }): Observable<T> {
    return this.execute(
      combineLatest([this.constructHeaders(), this.constructUrlForPath(path)]).pipe(
        concatMap(([httpOptions, url]) => this.httpClient.delete<T>(url, { headers: httpOptions, ...options }))
      )
    );
  }
}
