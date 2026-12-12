import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

import { Configurations, Language } from '../../models/configurations/configurations.model';
import { CookiesService } from '../cookies/cookies.service';

const LANGUAGE_STORAGE_KEY = 'preferredLocale';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private document = inject(DOCUMENT);
  private cookiesService = inject(CookiesService);

  resolveInitialLanguage(config: Configurations): Language {
    const functionalConsent = this.cookiesService.cookieConsentFor('functional');
    const persistentChoice = this.cookiesService.get(LANGUAGE_STORAGE_KEY);
    if (persistentChoice && !functionalConsent) {
      this.cookiesService.remove(LANGUAGE_STORAGE_KEY);
    }

    const languages = config.languages ?? [config.selectedLanguage];
    const persistentLanguage = languages.find(language => language.id === persistentChoice);
    if (functionalConsent && persistentLanguage) {
      return persistentLanguage;
    }

    const tabChoice = this.readTabChoice();
    return languages.find(language => language.id === tabChoice) ?? config.selectedLanguage;
  }

  saveLanguageChoice(language: Language): void {
    this.writeTabChoice(language.id);
    if (this.cookiesService.cookieConsentFor('functional')) {
      const expires = new Date();
      expires.setFullYear(expires.getFullYear() + 1);
      this.cookiesService.put(LANGUAGE_STORAGE_KEY, language.id, { expires });
    }
  }

  keepLanguageForTab(language: Language): void {
    this.cookiesService.remove(LANGUAGE_STORAGE_KEY);
    this.writeTabChoice(language.id);
  }

  private readTabChoice(): string | null {
    try {
      return this.document.defaultView?.sessionStorage.getItem(LANGUAGE_STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
  }

  private writeTabChoice(languageId: string): void {
    try {
      this.document.defaultView?.sessionStorage.setItem(LANGUAGE_STORAGE_KEY, languageId);
    } catch {
      // Storage not available: the language stays selected until the tab is reloaded.
    }
  }
}
