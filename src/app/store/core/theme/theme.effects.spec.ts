import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { ReplaySubject, Subject, take } from 'rxjs';

import { CookiesService } from '../../../services/cookies/cookies.service';
import { ThemeService } from '../../../services/theme/theme.service';
import { chooseTheme, chooseThemeSuccessful, loadTheme, loadThemeSuccessful } from './theme.actions';
import { ThemeEffects } from './theme.effects';

describe('ThemeEffects', () => {
  describe('UC-001: Theme wählen', () => {
    let actions$: ReplaySubject<Action>;
    let themeService: jasmine.SpyObj<ThemeService>;
    let functionalConsentRevoked: Subject<void>;
    let effects: ThemeEffects;

    beforeEach(() => {
      actions$ = new ReplaySubject(1);
      themeService = jasmine.createSpyObj<ThemeService>('ThemeService', [
        'resolveInitialTheme',
        'applyTheme',
        'saveThemeChoice',
        'keepThemeForTab',
      ]);
      functionalConsentRevoked = new Subject<void>();
      TestBed.configureTestingModule({
        providers: [
          ThemeEffects,
          provideMockActions(() => actions$),
          { provide: ThemeService, useValue: themeService },
          { provide: CookiesService, useValue: { functionalConsentRevoked$: functionalConsentRevoked.asObservable() } },
        ],
      });
      effects = TestBed.inject(ThemeEffects);
    });

    it('BR-002: should apply the theme that applies when the page is called', done => {
      themeService.resolveInitialTheme.and.returnValue('light');

      effects.loadTheme$.pipe(take(1)).subscribe(action => {
        expect(themeService.applyTheme).toHaveBeenCalledOnceWith('light');
        expect(action).toEqual(loadThemeSuccessful({ theme: 'light' }));
        done();
      });
      actions$.next(loadTheme());
    });

    it('BR-002: should not determine the theme again on a navigation within the website', () => {
      effects.loadTheme$.subscribe();

      actions$.next({ type: '@ngrx/router-store/navigated' });

      expect(themeService.resolveInitialTheme).not.toHaveBeenCalled();
      expect(themeService.applyTheme).not.toHaveBeenCalled();
    });

    it('steps 2 and 4: should show the chosen theme without reloading and store the theme choice', done => {
      effects.chooseTheme$.pipe(take(1)).subscribe(action => {
        expect(themeService.applyTheme).toHaveBeenCalledOnceWith('light');
        expect(themeService.saveThemeChoice).toHaveBeenCalledOnceWith('light');
        expect(action).toEqual(chooseThemeSuccessful({ theme: 'light' }));
        done();
      });
      actions$.next(chooseTheme({ theme: 'light' }));
    });

    it('NFR-001: should show the chosen theme before the theme choice is stored', () => {
      const order: string[] = [];
      themeService.applyTheme.and.callFake(() => order.push('apply'));
      themeService.saveThemeChoice.and.callFake(() => order.push('save'));
      effects.chooseTheme$.subscribe();

      actions$.next(chooseTheme({ theme: 'light' }));

      expect(order).toEqual(['apply', 'save']);
    });

    it('BR-006: should keep the theme for the tab when the functional consent is revoked', () => {
      effects.keepThemeOnConsentRevocation$.subscribe();

      functionalConsentRevoked.next();

      expect(themeService.keepThemeForTab).toHaveBeenCalledTimes(1);
    });
  });
});
