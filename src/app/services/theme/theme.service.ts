import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

import {
  DEFAULT_THEME_ID,
  isThemeId,
  THEME_ATTRIBUTE,
  THEME_STORAGE_KEY,
  ThemeId,
} from '../../models/theme/theme.model';
import { CookiesService } from '../cookies/cookies.service';

/**
 * Reads, applies and stores the theme choice of the visitor (UC-001 Theme wählen).
 * The persistent choice lives in a functional cookie, the choice of a browser tab in the session storage.
 * The script in `index.html` resolves the theme in the same way before Angular starts (NFR-005).
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private document = inject(DOCUMENT);
  private cookiesService = inject(CookiesService);

  // UC-001 BR-002: A stored choice with consent wins, then the tab's choice, else Theme Dark.
  resolveInitialTheme(): ThemeId {
    const functionalConsent = this.cookiesService.cookieConsentFor('functional');
    const persistentChoice = this.cookiesService.get(THEME_STORAGE_KEY);
    if (persistentChoice && !functionalConsent) {
      // a persistent choice is only allowed with consent for functional cookies (Entity THEME_CHOICE)
      this.cookiesService.remove(THEME_STORAGE_KEY);
    }
    if (functionalConsent && isThemeId(persistentChoice)) {
      return persistentChoice;
    }
    const tabChoice = this.readTabChoice();
    return isThemeId(tabChoice) ? tabChoice : DEFAULT_THEME_ID;
  }

  // UC-001 BR-005: The theme changes only in this tab; other open tabs are not notified.
  applyTheme(theme: ThemeId): void {
    this.document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
  }

  // UC-001 BR-004: With functional consent the choice is kept 1 year, otherwise only for the tab.
  saveThemeChoice(theme: ThemeId): void {
    this.writeTabChoice(theme);
    if (this.cookiesService.cookieConsentFor('functional')) {
      const expires = new Date();
      expires.setFullYear(expires.getFullYear() + 1);
      // UC-001 A2: if the browser refuses the cookie, the tab choice written above still applies.
      this.cookiesService.put(THEME_STORAGE_KEY, theme, { expires });
    }
  }

  // UC-001 BR-006: Revoking consent deletes the stored choice; the tab keeps its current theme.
  keepThemeForTab(): void {
    this.cookiesService.remove(THEME_STORAGE_KEY);
    const currentTheme = this.document.documentElement.getAttribute(THEME_ATTRIBUTE);
    if (isThemeId(currentTheme)) {
      this.writeTabChoice(currentTheme);
    }
  }

  private readTabChoice(): string | null {
    try {
      return this.document.defaultView?.sessionStorage.getItem(THEME_STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
  }

  private writeTabChoice(theme: ThemeId): void {
    try {
      this.document.defaultView?.sessionStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // storage not available: the theme stays applied until the tab is reloaded
    }
  }
}
