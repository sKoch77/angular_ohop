import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';

import { ThemeFacade } from '../../../../core/facades/theme.facade';
import { Theme, ThemeId, THEMES } from '../../../../models/theme/theme.model';
import { ThemeSwitchComponent } from './theme-switch.component';

describe('ThemeSwitchComponent', () => {
  describe('UC-001: Theme wählen', () => {
    let fixture: ComponentFixture<ThemeSwitchComponent>;
    let themes$: BehaviorSubject<readonly Theme[]>;
    let activeTheme$: BehaviorSubject<ThemeId>;
    let themeFacade: jasmine.SpyObj<ThemeFacade>;

    beforeEach(async () => {
      themes$ = new BehaviorSubject<readonly Theme[]>(THEMES);
      activeTheme$ = new BehaviorSubject<ThemeId>('dark');
      themeFacade = jasmine.createSpyObj<ThemeFacade>('ThemeFacade', ['chooseTheme'], {
        themes$: themes$.asObservable(),
        activeTheme$: activeTheme$.asObservable(),
      });

      await TestBed.configureTestingModule({
        imports: [ThemeSwitchComponent],
        providers: [provideTranslateService(), { provide: ThemeFacade, useValue: themeFacade }],
      }).compileComponents();

      fixture = TestBed.createComponent(ThemeSwitchComponent);
      fixture.detectChanges();
    });

    function element(): HTMLElement {
      return fixture.nativeElement;
    }

    function radios(): HTMLInputElement[] {
      return Array.from(element().querySelectorAll<HTMLInputElement>('input[type="radio"]'));
    }

    function radio(theme: ThemeId): HTMLInputElement {
      return element().querySelector<HTMLInputElement>(`#theme-switch-${theme}`) as HTMLInputElement;
    }

    function accessibleName(input: HTMLInputElement): string | undefined {
      return element().querySelector(`label[for="${input.id}"]`)?.textContent?.trim();
    }

    it('BR-001: should offer Theme Dark and Theme Light', () => {
      expect(radios().map(input => input.value)).toEqual(['dark', 'light']);
      expect(radios().map(input => accessibleName(input))).toEqual([
        'header.theme-switch.dark.label',
        'header.theme-switch.light.label',
      ]);
    });

    it('precondition: should mark the active theme', () => {
      expect(radio('dark').checked).toBeTrue();
      expect(radio('light').checked).toBeFalse();
    });

    it('step 1: should request the theme the visitor chooses', () => {
      radio('light').click();

      expect(themeFacade.chooseTheme).toHaveBeenCalledOnceWith('light');
    });

    it('step 1: should not request a theme again when the visitor chooses the active theme', () => {
      radio('dark').click();

      expect(themeFacade.chooseTheme).not.toHaveBeenCalled();
    });

    it('step 3: should mark the chosen theme as active', () => {
      activeTheme$.next('light');
      fixture.detectChanges();

      expect(radio('light').checked).toBeTrue();
      expect(radio('dark').checked).toBeFalse();
    });

    it('NFR-006: should have an accessible name', () => {
      const group = element().querySelector('[role="radiogroup"]');

      expect(group?.getAttribute('aria-label')).toBe('header.theme-switch.label');
    });

    it('NFR-006: should be operable with the keyboard as one group of radio buttons', () => {
      const names = new Set(radios().map(input => input.name));

      expect(names.size).toBe(1);
      expect(radios().every(input => !input.disabled && input.tabIndex >= 0)).toBeTrue();
    });

    it('NFR-007: should offer a further theme from its entry in the theme list alone', () => {
      const sepia = 'sepia' as ThemeId;
      themes$.next([
        ...THEMES,
        { id: sepia, nameKey: 'header.theme-switch.sepia.label', isDefault: false, iconClass: 'bi-cup-hot-fill' },
      ]);
      fixture.detectChanges();

      expect(radios().map(input => input.value)).toEqual(['dark', 'light', 'sepia']);
      expect(accessibleName(radio(sepia))).toBe('header.theme-switch.sepia.label');

      radio(sepia).click();

      expect(themeFacade.chooseTheme).toHaveBeenCalledOnceWith(sepia);
    });

    describe('Kontrast in Theme Light', () => {
      const initialTheme = document.documentElement.getAttribute('data-theme');
      // C-004: the header #041d24 becomes #ffffff in Theme Light
      const header = [255, 255, 255];

      afterEach(() => {
        if (initialTheme) {
          document.documentElement.setAttribute('data-theme', initialTheme);
        } else {
          document.documentElement.removeAttribute('data-theme');
        }
      });

      function channels(color: string): number[] {
        return (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
      }

      function luminance([r, g, b]: number[]): number {
        const channel = (value: number) => {
          const c = value / 255;
          return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
      }

      function contrast(foreground: number[], background: number[]): number {
        const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
        return (lighter + 0.05) / (darker + 0.05);
      }

      function activeLabelInLight(): CSSStyleDeclaration {
        document.documentElement.setAttribute('data-theme', 'light');
        return getComputedStyle(element().querySelector(`label[for="${radio('dark').id}"]`) as HTMLElement);
      }

      it('NFR-004: should show the active theme with the surface #2aa3c1 and a border of at least 3:1 to the header (C-004)', () => {
        const active = activeLabelInLight();

        expect(channels(active.backgroundColor)).toEqual([42, 163, 193]);
        expect(channels(active.borderTopColor)).toEqual([29, 111, 131]);
        expect(contrast(channels(active.borderTopColor), header)).toBeGreaterThanOrEqual(3);
      });

      it('NFR-002: should show the name of the active theme with at least 4.5:1 to its surface #2aa3c1', () => {
        const active = activeLabelInLight();

        expect(channels(active.backgroundColor)).toEqual([42, 163, 193]);
        expect(contrast(channels(active.color), channels(active.backgroundColor))).toBeGreaterThanOrEqual(4.5);
      });
    });

    it('C-006: should have all texts of the theme selection in German and English', async () => {
      const keys = ['header.theme-switch.label', 'header.theme-switch.dark.label', 'header.theme-switch.light.label'];

      for (const language of ['de_DE', 'en_US']) {
        const translations: Record<string, string> = await (await fetch(`/assets/i18n/${language}.json`)).json();
        keys.forEach(key => expect(translations[key]).withContext(`${language} ${key}`).toBeTruthy());
      }
    });
  });
});
