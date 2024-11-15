import { Injectable } from '@angular/core';
import { User } from '../../models/users/users.model';
import { map, Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { UsersMapper } from '../../models/users/users.mapper';

/**
 * The User Service is responsible for handling the user process.
 */
@Injectable({ providedIn: 'root' })
export class UsersService {
  baseURL: string = environment.restClientBaseURL;

  constructor(private httpClient: HttpClient) {}

  /**
   * Get a list of users stored in the ohop micro service.
   * returns an observable of user data of new created user.
   */
  getUserProfile(id: string, token: string): Observable<User> {
    if (!token || !id) {
      return throwError(() => new Error('Get user list failed because of missing user token or id!'));
    }

    const defaultHeaders = new HttpHeaders()
      .set('content-type', 'application/json')
      .set('Accept', 'application/json')
      .set('Authorization', 'Bearer ' + token);

    return this.httpClient
      .get<User>(this.baseURL.concat('/users/').concat(id), { headers: defaultHeaders })
      .pipe(map(user => UsersMapper.fromOHOP_MS(user, token)));
  }

  /**
   * Get a list of users stored in the ohop micro service.
   * returns an observable of user data of new created user.
   */
  getUserList(token: string): Observable<User[]> {
    if (!token) {
      return throwError(() => new Error('Get user list failed because of missing user token'));
    }

    const defaultHeaders = new HttpHeaders()
      .set('content-type', 'application/json')
      .set('Accept', 'application/json')
      .set('Authorization', 'Bearer ' + token);

    return this.httpClient
      .get<User[]>(this.baseURL.concat('/users'), { headers: defaultHeaders })
      .pipe(map(users => UsersMapper.filterUserData(users)));
  }

  /**
   * Set the user roles in the ohop micro service.
   * returns an observable of user data of the updated user.
   */
  updateUserRoles(user: User): Observable<User> {
    if (!user || !user.token || !user.id || !user.type) {
      return throwError(() => new Error('User update failed because of missing user data'));
    }

    const defaultHeaders = new HttpHeaders()
      .set('content-type', 'application/json')
      .set('Accept', 'application/json')
      .set('Authorization', 'Bearer ' + user.token);

    return this.httpClient
      .patch<User>(this.baseURL.concat('/users/').concat(user.id), user, { headers: defaultHeaders })
      .pipe(map(user => user));
  }
}
