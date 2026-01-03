import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { CoreState } from '../../store/core/core/core.reducer';
import { getImageNameList, getLanguages, getSelectedLanguage } from '../../store/core/core/core.selectors';
import { Language } from '../../models/configurations/configurations.model';
import { loadImageNameList, setLanguage } from '../../store/core/core/core.actions';
import { Observable } from 'rxjs';
import { successMessage } from '../../store/core/messages';
import { Email } from '../../models/emails/emails.model';
import { ImagesService } from '../../services/images/images.services';

@Injectable({ providedIn: 'root' })
export class AccountFacade {
  constructor(
    private store: Store<{ core: CoreState }>,
    private imageService: ImagesService
  ) {}

  selectedLanguage$ = this.store.pipe(select(getSelectedLanguage));
  languages$ = this.store.pipe(select(getLanguages));
  imageNameList$ = this.store.pipe(select(getImageNameList));

  setLanguage(language: Language) {
    this.store.dispatch(setLanguage({ language: language }));
  }

  getSelectedLanguage() {
    return this.store.pipe(select(getSelectedLanguage));
  }

  loadImageNameList() {
    this.store.dispatch(loadImageNameList());
  }

  uploadFile(file: File): Observable<string> {
    return this.imageService.uploadFile(file);
  }

  deleteFile(fileName: string): Observable<string> {
    return this.imageService.deleteFile(fileName);
  }

  successfulFileUpload(message: string) {
    this.store.dispatch(successMessage({ message }));
    this.loadImageNameList();
  }

  successfulFileDeletion(message: string) {
    this.store.dispatch(successMessage({ message }));
    this.loadImageNameList();
  }

  sendEmail(email: Email): Observable<string> {
    return this.imageService.sendEmail(email);
  }
}
