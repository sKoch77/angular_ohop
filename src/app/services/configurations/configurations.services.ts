import { Injectable } from '@angular/core';
import { Configurations } from '../../models/configurations/configurations.model';
import { Observable, of } from 'rxjs';
import { ConfigurationsMapper } from '../../models/configurations/configurations.mapper';
import { environment } from '../../../environments/environment';
import { getLanguageType } from '../../utils/operators';

/**
 * The Configurations Service handles the interaction with the REST API concerning appliction configurations.
 */
@Injectable({ providedIn: 'root' })
export class ConfigurationService {
  getConfigurations(): Observable<Configurations> {
    return of(
      ConfigurationsMapper.fromData({
        defaultLanguage: getLanguageType(environment.defaultLocale),
        languages: environment.locales.map(locale => getLanguageType(locale)),
        instagram_url: environment.instagramURL,
        youtube_url: environment.youtubeURL,
        sender_mail_address: environment.sender_mail_address,
      })
    );
  }
}
