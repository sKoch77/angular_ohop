import { APP_BASE_HREF, DOCUMENT } from '@angular/common';
import { Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ThemeId } from '../../models/theme/theme.model';
import { CookiesService } from '../cookies/cookies.service';
import { ThemeService } from './theme.service';

const FUNCTIONAL_CONSENT = { enabledOptions: ['required', 'functional'], version: 1 };
const REQUIRED_ONLY_CONSENT = { enabledOptions: ['required'], version: 1 };

/** A browser: the cookies are shared by all tabs. */
class FakeBrowser {
  readonly cookies = new Map<string, { value: string; expires?: Date }>();
  refusesCookies = false;

  giveConsent(consent: { enabledOptions: string[]; version: number }): void {
    this.cookies.set('cookieConsent', { value: JSON.stringify(consent) });
  }

  storedThemeChoice(): string | undefined {
    return this.cookies.get('preferredTheme')?.value;
  }
}

/** A browser tab: it has its own session storage, which survives a reload of the tab. */
class FakeTab {
  readonly sessionStorage = new Map<string, string>();
  storageAvailable = true;
  themeService!: ThemeService;
  private attributes = new Map<string, string>();

  constructor(private browser: FakeBrowser) {
    this.open();
  }

  /** Aufruf einer Seite in this tab: a new document, the session storage stays. */
  callPage(): void {
    this.open();
    this.themeService.applyTheme(this.themeService.resolveInitialTheme());
  }

  get theme(): string | null {
    return this.attributes.get('data-theme') ?? null;
  }

  private open(): void {
    this.attributes = new Map<string, string>();
    const browser = this.browser;
    const attributes = this.attributes;
    const sessionStorage = this.sessionStorage;
    const isStorageAvailable = () => this.storageAvailable;
    const storage = {
      getItem: (key: string) => sessionStorage.get(key) ?? null,
      setItem: (key: string, value: string) => sessionStorage.set(key, value),
    };
    const fakeDocument = {
      get cookie(): string {
        return Array.from(browser.cookies.entries())
          .map(([name, cookie]) => `${encodeURIComponent(name)}=${encodeURIComponent(cookie.value)}`)
          .join('; ');
      },
      set cookie(cookieString: string) {
        if (browser.refusesCookies) {
          return;
        }
        const [pair, ...options] = cookieString.split(';');
        const index = pair.indexOf('=');
        const name = decodeURIComponent(pair.substring(0, index));
        const value = decodeURIComponent(pair.substring(index + 1));
        const expiresOption = options.find(option => option.startsWith('expires='));
        const expires = expiresOption ? new Date(expiresOption.substring('expires='.length)) : undefined;
        if (!value || (expires && expires.getTime() <= Date.now())) {
          browser.cookies.delete(name);
        } else {
          browser.cookies.set(name, { value, expires });
        }
      },
      documentElement: {
        getAttribute: (name: string) => attributes.get(name) ?? null,
        setAttribute: (name: string, value: string) => attributes.set(name, value),
      },
      defaultView: {
        get sessionStorage() {
          if (!isStorageAvailable()) {
            throw new DOMException('The operation is insecure.', 'SecurityError');
          }
          return storage;
        },
        location: { reload: () => undefined },
      },
    };
    const cookiesService = new CookiesService('/', fakeDocument as unknown as Document);
    const injector = Injector.create({
      providers: [
        { provide: DOCUMENT, useValue: fakeDocument },
        { provide: CookiesService, useValue: cookiesService },
        { provide: ThemeService, useClass: ThemeService, deps: [] },
      ],
    });
    this.themeService = injector.get(ThemeService);
  }
}

describe('ThemeService', () => {
  describe('UC-001: Theme wählen', () => {
    let browser: FakeBrowser;
    let tab: FakeTab;

    beforeEach(() => {
      browser = new FakeBrowser();
      tab = new FakeTab(browser);
    });

    /** Main success scenario steps 1–4 as the effect runs them. */
    function chooseTheme(inTab: FakeTab, theme: ThemeId): void {
      inTab.themeService.applyTheme(theme);
      inTab.themeService.saveThemeChoice(theme);
    }

    describe('BR-002: Theme beim Aufruf einer Seite', () => {
      it('should show Theme Dark on the first visit', () => {
        tab.callPage();

        expect(tab.theme).toBe('dark');
      });

      it('should apply the persistent theme choice when functional consent is given', () => {
        browser.giveConsent(FUNCTIONAL_CONSENT);
        browser.cookies.set('preferredTheme', { value: 'light' });

        tab.callPage();

        expect(tab.theme).toBe('light');
      });

      it('should prefer the persistent theme choice over the theme choice of the tab', () => {
        browser.giveConsent(FUNCTIONAL_CONSENT);
        browser.cookies.set('preferredTheme', { value: 'light' });
        tab.sessionStorage.set('preferredTheme', 'dark');

        tab.callPage();

        expect(tab.theme).toBe('light');
      });

      it('should apply the theme choice of the tab when there is no persistent theme choice', () => {
        tab.sessionStorage.set('preferredTheme', 'light');

        tab.callPage();

        expect(tab.theme).toBe('light');
      });

      it('should ignore a persistent theme choice without functional consent and delete it (C-007)', () => {
        browser.giveConsent(REQUIRED_ONLY_CONSENT);
        browser.cookies.set('preferredTheme', { value: 'light' });

        tab.callPage();

        expect(tab.theme).toBe('dark');
        expect(browser.storedThemeChoice()).toBeUndefined();
      });

      it('should show Theme Dark when the stored theme choice names no theme', () => {
        browser.giveConsent(FUNCTIONAL_CONSENT);
        browser.cookies.set('preferredTheme', { value: 'sepia' });
        tab.sessionStorage.set('preferredTheme', 'sepia');

        tab.callPage();

        expect(tab.theme).toBe('dark');
      });

      it('should not transfer the theme choice of a tab to another tab', () => {
        tab.callPage();
        chooseTheme(tab, 'light');

        const otherTab = new FakeTab(browser);
        otherTab.callPage();

        expect(otherTab.theme).toBe('dark');
      });
    });

    describe('BR-004: Speicherdauer der Theme-Wahl', () => {
      afterEach(() => jasmine.clock().uninstall());

      it('should store the theme choice for 1 year with functional consent', () => {
        jasmine.clock().install();
        jasmine.clock().mockDate(new Date('2026-12-11T10:00:00Z'));
        browser.giveConsent(FUNCTIONAL_CONSENT);
        tab.callPage();

        chooseTheme(tab, 'light');

        expect(browser.storedThemeChoice()).toBe('light');
        expect(browser.cookies.get('preferredTheme')?.expires).toEqual(new Date('2027-12-11T10:00:00Z'));
      });

      it('should restart the period of 1 year with every new theme choice', () => {
        jasmine.clock().install();
        jasmine.clock().mockDate(new Date('2026-12-11T10:00:00Z'));
        browser.giveConsent(FUNCTIONAL_CONSENT);
        tab.callPage();
        chooseTheme(tab, 'light');

        jasmine.clock().mockDate(new Date('2027-03-01T08:30:00Z'));
        chooseTheme(tab, 'dark');

        expect(browser.storedThemeChoice()).toBe('dark');
        expect(browser.cookies.get('preferredTheme')?.expires).toEqual(new Date('2028-03-01T08:30:00Z'));
      });

      it('should apply the stored theme choice on the next visit in the same browser', () => {
        browser.giveConsent(FUNCTIONAL_CONSENT);
        tab.callPage();
        chooseTheme(tab, 'light');

        const nextVisit = new FakeTab(browser);
        nextVisit.callPage();

        expect(nextVisit.theme).toBe('light');
      });

      it('should not make a theme choice persistent when the consent is given after the choice', () => {
        tab.callPage();
        chooseTheme(tab, 'light');

        browser.giveConsent(FUNCTIONAL_CONSENT);
        tab.callPage();

        expect(tab.theme).toBe('light');
        expect(browser.storedThemeChoice()).toBeUndefined();
      });
    });

    describe('A1: Keine Cookie-Einwilligung für funktionale Cookies', () => {
      it('should keep the theme choice only for the tab and store nothing beyond it', () => {
        tab.callPage();

        chooseTheme(tab, 'light');

        expect(tab.theme).toBe('light');
        expect(tab.sessionStorage.get('preferredTheme')).toBe('light');
        expect(browser.storedThemeChoice()).toBeUndefined();
      });

      it('should keep the theme choice when a page is called in the same tab', () => {
        tab.callPage();
        chooseTheme(tab, 'light');

        tab.callPage();

        expect(tab.theme).toBe('light');
      });
    });

    describe('A2: Browser lässt das Speichern nicht zu', () => {
      it('should keep the theme choice for the tab without an error when the browser refuses the cookie', () => {
        browser.giveConsent(FUNCTIONAL_CONSENT);
        browser.refusesCookies = true;
        tab.callPage();

        expect(() => chooseTheme(tab, 'light')).not.toThrow();
        tab.callPage();

        expect(browser.storedThemeChoice()).toBeUndefined();
        expect(tab.theme).toBe('light');
      });

      it('should apply the theme choice without an error when the browser offers no tab storage', () => {
        tab.storageAvailable = false;
        tab.callPage();

        expect(() => chooseTheme(tab, 'light')).not.toThrow();
        expect(tab.theme).toBe('light');
      });
    });

    describe('BR-005: Andere geöffnete Browser-Tabs', () => {
      it('should keep the theme of another open tab until a page is called in it', () => {
        browser.giveConsent(FUNCTIONAL_CONSENT);
        tab.callPage();
        const otherTab = new FakeTab(browser);
        otherTab.callPage();

        chooseTheme(tab, 'light');

        expect(tab.theme).toBe('light');
        expect(otherTab.theme).toBe('dark');

        otherTab.callPage();

        expect(otherTab.theme).toBe('light');
      });
    });

    describe('BR-006: Widerruf der Cookie-Einwilligung', () => {
      beforeEach(() => {
        browser.giveConsent(FUNCTIONAL_CONSENT);
        browser.cookies.set('preferredTheme', { value: 'light' });
      });

      function revokeConsentIn(revokingTab: FakeTab): void {
        revokingTab.themeService.keepThemeForTab();
        browser.giveConsent(REQUIRED_ONLY_CONSENT);
      }

      it('should delete the persistent theme choice', () => {
        tab.callPage();

        revokeConsentIn(tab);

        expect(browser.storedThemeChoice()).toBeUndefined();
      });

      it('should keep the current theme in the revoking tab, also when a page is called in it', () => {
        tab.callPage();

        revokeConsentIn(tab);
        tab.callPage();

        expect(tab.theme).toBe('light');
      });

      it('should apply BR-002 in another open tab once a page is called in it', () => {
        tab.callPage();
        const otherTab = new FakeTab(browser);
        otherTab.callPage();

        revokeConsentIn(tab);

        expect(otherTab.theme).toBe('light');

        otherTab.callPage();

        expect(otherTab.theme).toBe('dark');
      });
    });

    describe('in the browser document', () => {
      const initialTheme = document.documentElement.getAttribute('data-theme');
      let themeService: ThemeService;
      let page: HTMLElement;

      beforeEach(() => {
        TestBed.configureTestingModule({ providers: [{ provide: APP_BASE_HREF, useValue: '/' }] });
        themeService = TestBed.inject(ThemeService);
        page = document.createElement('div');
        document.body.appendChild(page);
      });

      afterEach(() => {
        page.remove();
        window.scrollTo({ top: 0, behavior: 'instant' });
        sessionStorage.removeItem('preferredTheme');
        if (initialTheme) {
          document.documentElement.setAttribute('data-theme', initialTheme);
        } else {
          document.documentElement.removeAttribute('data-theme');
        }
      });

      // A reload of the page would also abort the Karma run ("Some of your tests did a full page reload!").
      it('step 2: should show the chosen theme without reloading the page and keep inputs and position', () => {
        page.innerHTML = '<input type="text" aria-label="Teamname" /><div style="height: 5000px"></div>';
        const input = page.querySelector('input') as HTMLInputElement;
        input.value = 'Drachenboot Jena';
        input.focus();
        window.scrollTo({ top: 400, behavior: 'instant' });
        const position = window.scrollY;
        themeService.applyTheme('dark');

        themeService.applyTheme('light');
        themeService.saveThemeChoice('light');

        expect(position).withContext('page is scrolled').toBeGreaterThan(0);
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
        expect(input.isConnected).toBeTrue();
        expect(input.value).toBe('Drachenboot Jena');
        expect(document.activeElement).toBe(input);
        expect(window.scrollY).toBe(position);
      });

      it('NFR-001: should show the whole page in the chosen theme within 1 second', () => {
        page.innerHTML = Array.from(
          { length: 500 },
          () => '<div class="page-container"><p class="color-corporate">One Hour of Power</p></div>'
        ).join('');
        themeService.applyTheme('dark');
        void page.offsetHeight;
        const lastPage = page.lastElementChild as HTMLElement;

        const start = performance.now();
        themeService.applyTheme('light');
        const background = getComputedStyle(lastPage).backgroundColor;
        void page.offsetHeight;
        const duration = performance.now() - start;

        expect(background).toBe('rgb(244, 247, 250)');
        expect(duration).toBeLessThan(1000);
      });
    });
  });
});
