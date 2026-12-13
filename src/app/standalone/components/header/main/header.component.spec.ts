import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { RacesFacade } from '../../../../core/facades/races.facade';
import { ThemeFacade } from '../../../../core/facades/theme.facade';
import { ThemeId, THEMES } from '../../../../models/theme/theme.model';
import { BackToTopComponent } from '../../general/back-to-top/back-to-top.component';
import { ImageComponent } from '../../general/image/image.component';
import { LanguageSwitchComponent } from '../language-switch/language-switch.component';
import { LoginComponent } from '../login/login.component';
import { NavigationComponent } from '../navigation/navigation.component';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  describe('UC-001: Theme wählen', () => {
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [HeaderComponent],
        providers: [
          provideTranslateService(),
          {
            provide: RacesFacade,
            useValue: jasmine.createSpyObj<RacesFacade>('RacesFacade', ['loadRaceRegistrations']),
          },
          {
            provide: ThemeFacade,
            useValue: jasmine.createSpyObj<ThemeFacade>('ThemeFacade', ['chooseTheme'], {
              themes$: of(THEMES),
              activeTheme$: of<ThemeId>('dark'),
            }),
          },
        ],
      })
        .overrideComponent(HeaderComponent, {
          remove: {
            imports: [LanguageSwitchComponent, LoginComponent, NavigationComponent, ImageComponent, BackToTopComponent],
          },
          add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] },
        })
        .compileComponents();
    });

    it('C-001: should show the theme selection in the header', () => {
      const fixture = TestBed.createComponent(HeaderComponent);
      fixture.detectChanges();

      const header: HTMLElement | null = fixture.nativeElement.querySelector('nav.navbar');

      expect(header?.querySelector('app-theme-switch [role="radiogroup"]')).not.toBeNull();
      expect(header?.querySelectorAll('app-theme-switch input[type="radio"]').length).toBe(THEMES.length);
    });
  });
});
