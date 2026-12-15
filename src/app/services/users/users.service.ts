import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { KeycloakUser } from '../../models/keycloak/keycloak-user.interface';
import { ApiService } from '../api.service';

/**
 * The User Service is responsible for handling the user process.
 */
@Injectable({ providedIn: 'root' })
export class UsersService {
  private apiService = inject(ApiService);

  sendGDPREmail(user: KeycloakUser): Observable<string> {
    return this.apiService.post<string>('/gdpr', user);
  }
}
