import { APP_BASE_HREF } from '@angular/common';
import { Injector, DOCUMENT } from '@angular/core';

import { Configurations, Language } from '../../models/configurations/configurations.model';
import { CookiesService } from '../cookies/cookies.service';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  const german: Language = { id: 'de_DE', shortName: 'DE' };
  const english: Language = { id: 'en_US', shortName: 'EN' };
  const config: Configurations = { selectedLanguage: german, languages: [german, english], dataServerBaseURL: '' };
  let cookies: jasmine.SpyObj<CookiesService>;
  let storage: jasmine.SpyObj<Storage>;
  let service: LanguageService;

  beforeEach(() => {
    cookies = jasmine.createSpyObj<CookiesService>('CookiesService', ['get', 'put', 'remove', 'cookieConsentFor']);
    storage = jasmine.createSpyObj<Storage>('Storage', ['getItem', 'setItem']);
    const injector = Injector.create({
      providers: [
        { provide: CookiesService, useValue: cookies },
        { provide: DOCUMENT, useValue: { defaultView: { sessionStorage: storage } } },
        { provide: LanguageService, useClass: LanguageService, deps: [] },
      ],
    });
    service = injector.get(LanguageService);
  });

  it('should restore a valid cookie with functional consent before the tab choice', () => {
    cookies.cookieConsentFor.and.returnValue(true);
    cookies.get.and.returnValue('en_US');
    storage.getItem.and.returnValue('de_DE');

    expect(service.resolveInitialLanguage(config)).toEqual(english);
    expect(storage.getItem).not.toHaveBeenCalled();
  });

  it('should delete a cookie without consent and restore the tab choice', () => {
    cookies.cookieConsentFor.and.returnValue(false);
    cookies.get.and.returnValue('en_US');
    storage.getItem.and.returnValue('de_DE');

    expect(service.resolveInitialLanguage(config)).toEqual(german);
    expect(cookies.remove).toHaveBeenCalledOnceWith('preferredLocale');
  });

  it('should ignore unknown stored languages and use the configured default', () => {
    cookies.cookieConsentFor.and.returnValue(true);
    cookies.get.and.returnValue('unknown');
    storage.getItem.and.returnValue('unknown');

    expect(service.resolveInitialLanguage(config)).toEqual(german);
  });

  it('should use the tab choice when the cookie has an unknown language', () => {
    cookies.cookieConsentFor.and.returnValue(true);
    cookies.get.and.returnValue('unknown');
    storage.getItem.and.returnValue('en_US');

    expect(service.resolveInitialLanguage(config)).toEqual(english);
  });

  it('should save a selection in the tab and for one year with consent', () => {
    jasmine.clock().install();
    try {
      jasmine.clock().mockDate(new Date('2026-12-11T10:00:00Z'));
      cookies.cookieConsentFor.and.returnValue(true);

      service.saveLanguageChoice(english);

      expect(storage.setItem).toHaveBeenCalledOnceWith('preferredLocale', 'en_US');
      expect(cookies.put).toHaveBeenCalledOnceWith('preferredLocale', 'en_US', {
        expires: new Date('2027-12-11T10:00:00Z'),
      });
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('should keep a selection in the tab only without consent', () => {
    cookies.cookieConsentFor.and.returnValue(false);

    service.saveLanguageChoice(english);

    expect(storage.setItem).toHaveBeenCalledOnceWith('preferredLocale', 'en_US');
    expect(cookies.put).not.toHaveBeenCalled();
  });

  it('should delete the cookie and keep the current language in the tab on consent revocation', () => {
    service.keepLanguageForTab(english);

    expect(cookies.remove).toHaveBeenCalledOnceWith('preferredLocale');
    expect(storage.setItem).toHaveBeenCalledOnceWith('preferredLocale', 'en_US');
  });

  it('should still use the configured default when tab storage is unavailable', () => {
    storage.getItem.and.throwError('Storage unavailable');
    storage.setItem.and.throwError('Storage unavailable');

    expect(service.resolveInitialLanguage(config)).toEqual(german);
    expect(() => service.saveLanguageChoice(english)).not.toThrow();
  });

  it('should restore a choice from the actual cookie service in a new tab', () => {
    const storedCookies = new Map<string, string>([
      ['cookieConsent', JSON.stringify({ enabledOptions: ['required', 'functional'], version: 1 })],
    ]);
    const fakeDocument = document.implementation.createHTMLDocument();
    Object.defineProperty(fakeDocument, 'cookie', {
      get: () =>
        Array.from(storedCookies, ([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`).join(
          '; '
        ),
      set: (value: string) => {
        const [pair] = value.split(';');
        const separator = pair.indexOf('=');
        storedCookies.set(decodeURIComponent(pair.slice(0, separator)), decodeURIComponent(pair.slice(separator + 1)));
      },
    });
    Object.defineProperty(fakeDocument, 'defaultView', { value: { sessionStorage: storage } });
    const injector = Injector.create({
      providers: [
        { provide: APP_BASE_HREF, useValue: '/' },
        { provide: CookiesService, useClass: CookiesService, deps: [] },
        { provide: DOCUMENT, useValue: fakeDocument },
        { provide: LanguageService, useClass: LanguageService, deps: [] },
      ],
    });
    const browserService = injector.get(LanguageService);

    browserService.saveLanguageChoice(english);
    storage.getItem.and.returnValue(null);

    expect(storedCookies.get('preferredLocale')).toBe('en_US');
    expect(browserService.resolveInitialLanguage(config)).toEqual(english);
  });
});
