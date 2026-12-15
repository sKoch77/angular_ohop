import { APP_BASE_HREF } from '@angular/common';
import { DOCUMENT, Injector } from '@angular/core';

import { CookiesService } from './cookies.service';

describe('CookiesService', () => {
  let service: CookiesService;
  let cookieString: string;
  let writtenCookies: string[];
  let reload: jasmine.Spy;

  beforeEach(() => {
    cookieString = '';
    writtenCookies = [];
    reload = jasmine.createSpy('reload');
    const fakeDocument = {
      get cookie(): string {
        return cookieString;
      },
      set cookie(value: string) {
        writtenCookies.push(value);
      },
      defaultView: { location: { reload } },
    };

    service = Injector.create({
      providers: [
        { provide: APP_BASE_HREF, useValue: '/base/' },
        { provide: DOCUMENT, useValue: fakeDocument },
        { provide: CookiesService, useClass: CookiesService, deps: [] },
      ],
    }).get(CookiesService);
  });

  function cookieOptions(cookie: string): string[] {
    return cookie.split(';').slice(1);
  }

  describe('get', () => {
    it('should return the decoded value of the requested cookie', () => {
      cookieString = 'preferredLocale=de_DE; user%20name=Max%20Mustermann';

      expect(service.get('preferredLocale')).toBe('de_DE');
      expect(service.get('user name')).toBe('Max Mustermann');
    });

    it('should return the first value when a cookie name occurs more than once', () => {
      cookieString = 'preferredLocale=de_DE; preferredLocale=en_US';

      expect(service.get('preferredLocale')).toBe('de_DE');
    });

    it('should return undefined for missing or empty cookies', () => {
      cookieString = 'empty=; invalid';

      expect(service.get('missing')).toBeUndefined();
      expect(service.get('empty')).toBeUndefined();
      expect(service.get('invalid')).toBeUndefined();
    });
  });

  describe('put', () => {
    it('should write the encoded cookie with the base href as default path', () => {
      service.put('user name', 'Max Mustermann');

      expect(writtenCookies.length).toBe(1);
      expect(writtenCookies[0]).toMatch(/^user%20name=Max%20Mustermann;/);
      expect(cookieOptions(writtenCookies[0])).toContain('path=/base/');
    });

    it('should apply the given path, domain and expiry date', () => {
      const expires = new Date('2027-01-01T00:00:00Z');

      service.put('preferredLocale', 'de_DE', { path: '/', domain: 'example.com', expires });

      const options = cookieOptions(writtenCookies[0]);
      expect(options).toContain('path=/');
      expect(options).toContain('domain=example.com');
      expect(options).toContain(`expires=${expires.toUTCString()}`);
    });

    it('should not set the secure flag when explicitly disabled', () => {
      service.put('preferredLocale', 'de_DE', { secure: false });

      expect(cookieOptions(writtenCookies[0])).not.toContain('secure');
    });
  });

  describe('remove', () => {
    it('should expire the cookie immediately', () => {
      service.remove('preferredLocale');

      expect(writtenCookies[0]).toMatch(/^preferredLocale=;/);
      expect(cookieOptions(writtenCookies[0])).toContain(`expires=${new Date(0).toUTCString()}`);
    });
  });

  describe('cookieConsentFor', () => {
    it('should return true when the option is enabled in the consent cookie', () => {
      cookieString = `cookieConsent=${encodeURIComponent(JSON.stringify({ enabledOptions: ['required', 'functional'], version: 1 }))}`;

      expect(service.cookieConsentFor('functional')).toBeTrue();
      expect(service.cookieConsentFor('tracking')).toBeFalse();
    });

    it('should return false when no consent was given', () => {
      expect(service.cookieConsentFor('required')).toBeFalse();
    });
  });

  describe('setCookiesConsentFor', () => {
    it('should delete all cookies that are not allowed', () => {
      cookieString = 'tracking=1; preferredLocale=de_DE; apiToken=token';

      service.setCookiesConsentFor(['required']);

      const deleted = writtenCookies.filter(cookie => /^[^=]+=;/.test(cookie)).map(cookie => cookie.split('=')[0]);
      expect(deleted).toEqual(['tracking']);
    });

    it('should store the selected options with the consent version for one year and reload the page', () => {
      const now = new Date('2026-12-03T10:00:00Z');
      jasmine.clock().install();
      jasmine.clock().mockDate(now);

      service.setCookiesConsentFor(['required', 'functional']);
      jasmine.clock().uninstall();

      const consentCookie = writtenCookies[writtenCookies.length - 1];
      const value = decodeURIComponent(consentCookie.split(';')[0].substring('cookieConsent='.length));
      expect(JSON.parse(value)).toEqual({ enabledOptions: ['required', 'functional'], version: 1 });
      expect(cookieOptions(consentCookie)).toContain(`expires=${new Date('2027-12-03T10:00:00Z').toUTCString()}`);
      expect(reload).toHaveBeenCalledTimes(1);
    });
  });

  it('should give consent for all configured options', () => {
    service.setCookiesConsentForAll();

    const consentCookie = writtenCookies[writtenCookies.length - 1];
    const value = decodeURIComponent(consentCookie.split(';')[0].substring('cookieConsent='.length));
    expect(JSON.parse(value).enabledOptions).toEqual(['required', 'functional', 'tracking']);
  });

  describe('UC-001: Theme wählen', () => {
    const functionalConsent = `cookieConsent=${encodeURIComponent(
      JSON.stringify({ enabledOptions: ['required', 'functional'], version: 1 })
    )}`;

    function revocations(): string[] {
      const events: string[] = [];
      service.functionalConsentRevoked$.subscribe(() => events.push(reload.calls.count() === 0 ? 'before reload' : ''));
      return events;
    }

    it('BR-006: should report the revocation of the functional consent before the page reloads', () => {
      cookieString = `${functionalConsent}; preferredTheme=light`;
      const events = revocations();

      service.setCookiesConsentFor(['required']);

      expect(events).toEqual(['before reload']);
    });

    it('BR-006: should report no revocation when the functional consent is kept', () => {
      cookieString = `${functionalConsent}; preferredTheme=light`;
      const events = revocations();

      service.setCookiesConsentFor(['required', 'functional', 'tracking']);

      expect(events).toEqual([]);
    });

    it('BR-006: should report no revocation when no functional consent was given before', () => {
      const events = revocations();

      service.setCookiesConsentFor(['required']);

      expect(events).toEqual([]);
    });

    it('BR-004: should keep the persistent theme choice when the consent is saved again with functional cookies', () => {
      cookieString = `${functionalConsent}; preferredTheme=light; tracking=1`;

      service.setCookiesConsentFor(['required', 'functional']);

      const deleted = writtenCookies.filter(cookie => /^[^=]+=;/.test(cookie)).map(cookie => cookie.split('=')[0]);
      expect(deleted).not.toContain('preferredTheme');
    });
  });
});
