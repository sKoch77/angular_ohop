import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Language } from '../../models/configurations/configurations.model';
import { Email } from '../../models/emails/emails.model';
import { ImagesService } from '../../services/images/images.services';
import { setLanguage } from '../../store/core/core/core.actions';
import { CoreState } from '../../store/core/core/core.reducer';
import { getLanguages, getSelectedLanguage } from '../../store/core/core/core.selectors';

@Injectable({ providedIn: 'root' })
export class AccountFacade {
  private store = inject<Store<{ core: CoreState }>>(Store);
  private imageService = inject(ImagesService);

  selectedLanguage$ = this.store.pipe(select(getSelectedLanguage));
  languages$ = this.store.pipe(select(getLanguages));

  getRacePictures(year: string): Observable<{ srcUrl: string; previewUrl: string }[]> {
    return this.imageService.getRacePictures(year);
  }

  getAccommodationsPictures(): Observable<string[]> {
    return this.imageService.getAccommodationsPictures();
  }

  getContentPictures(): Observable<string[]> {
    return this.imageService.getContentPictures();
  }

  setLanguage(language: Language) {
    this.store.dispatch(setLanguage({ language: language }));
  }

  getSelectedLanguage() {
    return this.store.pipe(select(getSelectedLanguage));
  }

  sendEmail(email: Email): Observable<string> {
    return this.imageService.sendEmail(email);
  }
}
