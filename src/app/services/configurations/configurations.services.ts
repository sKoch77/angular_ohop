import { Injectable } from '@angular/core';
import { Configurations } from '../../models/configurations/configurations.model';
import { Observable, of } from 'rxjs';
import { ConfigurationsMapper } from '../../models/configurations/configurations.mapper';
import { environment } from '../../../environments/environment';

/**
 * The Configurations Service handles the interaction with the REST API concerning appliction configurations.
 */
@Injectable({ providedIn: 'root' })
export class ConfigurationService {
  getConfigurations(): Observable<Configurations> {
    return of(
      ConfigurationsMapper.fromData({
        defaultLanguage: environment.defaultLocale,
        languages: environment.locales,
        sender_mail_addresses: environment.sender_mail_addresses,
        dataServerBaseURL: environment.dataServerBaseURL,
        keycloak: environment.keycloak,
      })
    );
  }
}
