import { THEMES } from './app/models/theme/theme.model';

const FUNCTIONAL_CONSENT = JSON.stringify({ enabledOptions: ['required', 'functional'], version: 1 });
const REQUIRED_ONLY_CONSENT = JSON.stringify({ enabledOptions: ['required'], version: 1 });

interface BrowserTab {
  cookies?: Record<string, string>;
  tabChoice?: string;
  storageAvailable?: boolean;
}

describe('index.html', () => {
  let indexDocument: Document;

  beforeAll(async () => {
    const html = await (await fetch('/index.html')).text();
    indexDocument = new DOMParser().parseFromString(html, 'text/html');
  });

  it("should contain no inline scripts or event handlers, so that the CSP allows script-src 'self'", () => {
    const inlineScripts = Array.from(indexDocument.querySelectorAll('script:not([src])'));
    const eventHandlers = Array.from(indexDocument.querySelectorAll('*')).flatMap(element =>
      element.getAttributeNames().filter(name => name.startsWith('on'))
    );

    expect(inlineScripts).toEqual([]);
    expect(eventHandlers).toEqual([]);
  });

  describe('UC-001: Theme wählen', () => {
    let themeScriptElement: HTMLScriptElement | null;
    let themeScript: string;

    beforeAll(async () => {
      themeScriptElement = indexDocument.querySelector<HTMLScriptElement>('script[src="theme-init.js"]');
      themeScript = await (await fetch('/theme-init.js')).text();
    });

    /** Runs the theme script of index.html as the browser does when a page is called in a tab. */
    function callPage(tab: BrowserTab): string | null {
      const attributes = new Map<string, string>();
      const fakeDocument = {
        cookie: Object.entries(tab.cookies ?? {})
          .map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value)}`)
          .join('; '),
        documentElement: { setAttribute: (name: string, value: string) => attributes.set(name, value) },
      };
      const fakeWindow = {
        get sessionStorage() {
          if (tab.storageAvailable === false) {
            throw new DOMException('The operation is insecure.', 'SecurityError');
          }
          return { getItem: (key: string) => (key === 'preferredTheme' ? (tab.tabChoice ?? null) : null) };
        },
      };
      new Function('document', 'window', themeScript)(fakeDocument, fakeWindow);
      return attributes.get('data-theme') ?? null;
    }

    it('NFR-005: should set the theme in the head, before the application starts', () => {
      expect(themeScriptElement).withContext('theme script').not.toBeNull();
      expect(themeScriptElement?.parentElement).toBe(indexDocument.head);
      expect(themeScriptElement?.type).toBe('');
      expect(themeScriptElement?.async).toBeFalse();
      expect(themeScriptElement?.defer).toBeFalse();
      expect(themeScript).toContain('data-theme');
      expect(indexDocument.body.querySelector('app-root')).not.toBeNull();
    });

    describe('BR-002: Theme beim Aufruf einer Seite', () => {
      it('NFR-005: should show Theme Dark on the first visit', () => {
        expect(callPage({})).toBe('dark');
      });

      it('NFR-005: should show the persistent theme choice when functional consent is given', () => {
        expect(callPage({ cookies: { cookieConsent: FUNCTIONAL_CONSENT, preferredTheme: 'light' } })).toBe('light');
      });

      it('NFR-005: should prefer the persistent theme choice over the theme choice of the tab', () => {
        const tab = { cookies: { cookieConsent: FUNCTIONAL_CONSENT, preferredTheme: 'light' }, tabChoice: 'dark' };

        expect(callPage(tab)).toBe('light');
      });

      it('NFR-005: should show the theme choice of the tab when there is no persistent theme choice', () => {
        expect(callPage({ tabChoice: 'light' })).toBe('light');
      });

      it('NFR-005: should ignore a persistent theme choice without functional consent (C-007)', () => {
        expect(callPage({ cookies: { cookieConsent: REQUIRED_ONLY_CONSENT, preferredTheme: 'light' } })).toBe('dark');
      });

      it('NFR-005: should show Theme Dark when the stored theme choice names no theme', () => {
        const tab = { cookies: { cookieConsent: FUNCTIONAL_CONSENT, preferredTheme: 'sepia' }, tabChoice: 'sepia' };

        expect(callPage(tab)).toBe('dark');
      });

      it('NFR-005: should show Theme Dark when the browser offers no tab storage', () => {
        expect(callPage({ storageAvailable: false })).toBe('dark');
      });

      it('NFR-005: should show the persistent theme choice when the browser offers no tab storage', () => {
        const tab = {
          cookies: { cookieConsent: FUNCTIONAL_CONSENT, preferredTheme: 'light' },
          storageAvailable: false,
        };

        expect(callPage(tab)).toBe('light');
      });
    });

    describe('NFR-007: Erweiterbarkeit um ein Theme', () => {
      THEMES.forEach(theme => {
        it(`should know the theme ${theme.id} of the theme selection as theme choice of the tab`, () => {
          expect(callPage({ tabChoice: theme.id })).toBe(theme.id);
        });

        it(`should know the theme ${theme.id} of the theme selection as persistent theme choice`, () => {
          expect(callPage({ cookies: { cookieConsent: FUNCTIONAL_CONSENT, preferredTheme: theme.id } })).toBe(theme.id);
        });
      });
    });
  });
});
