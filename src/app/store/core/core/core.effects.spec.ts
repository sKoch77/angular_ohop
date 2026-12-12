import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject, Subject, take } from 'rxjs';

import { TeamsFacade } from '../../../core/facades/teams.facade';
import { Configurations, Language } from '../../../models/configurations/configurations.model';
import { ConfigurationService } from '../../../services/configurations/configurations.services';
import { CookiesService } from '../../../services/cookies/cookies.service';
import { ImagesService } from '../../../services/images/images.services';
import { KeycloakService } from '../../../services/keycloak/keycloak.service';
import { LanguageService } from '../../../services/language/language.service';
import { RacesService } from '../../../services/races/races.services';
import { loadConfigurations, loadConfigurationsSuccessful, setLanguage } from './core.actions';
import { CoreEffects } from './core.effects';
import { getSelectedLanguage } from './core.selectors';

describe('CoreEffects language persistence', () => {
  const german: Language = { id: 'de_DE', shortName: 'DE' };
  const english: Language = { id: 'en_US', shortName: 'EN' };
  const config: Configurations = { selectedLanguage: german, languages: [german, english], dataServerBaseURL: '' };
  let actions$: ReplaySubject<Action>;
  let revoked$: Subject<void>;
  let languageService: jasmine.SpyObj<LanguageService>;
  let store: MockStore;
  let effects: CoreEffects;

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);
    revoked$ = new Subject<void>();
    languageService = jasmine.createSpyObj<LanguageService>('LanguageService', [
      'resolveInitialLanguage',
      'saveLanguageChoice',
      'keepLanguageForTab',
    ]);
    TestBed.configureTestingModule({
      providers: [
        CoreEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ConfigurationService, useValue: { getConfigurations: () => of(config) } },
        { provide: CookiesService, useValue: { functionalConsentRevoked$: revoked$.asObservable() } },
        { provide: LanguageService, useValue: languageService },
        { provide: RacesService, useValue: {} },
        { provide: KeycloakService, useValue: {} },
        { provide: ImagesService, useValue: {} },
        { provide: TeamsFacade, useValue: { teams$: of([]) } },
      ],
    });
    store = TestBed.inject(MockStore);
    effects = TestBed.inject(CoreEffects);
  });

  afterEach(() => store.resetSelectors());

  it('should restore the language when loading configuration without saving it again', done => {
    languageService.resolveInitialLanguage.and.returnValue(english);

    effects.loadConfigurations$.pipe(take(1)).subscribe(action => {
      expect(languageService.resolveInitialLanguage).toHaveBeenCalledOnceWith(config);
      expect(action).toEqual(loadConfigurationsSuccessful({ config: { ...config, selectedLanguage: english } }));
      expect(languageService.saveLanguageChoice).not.toHaveBeenCalled();
      done();
    });
    actions$.next(loadConfigurations());
  });

  it('should save a language selected by the user', () => {
    effects.saveLanguage$.subscribe();

    actions$.next(setLanguage({ language: english }));

    expect(languageService.saveLanguageChoice).toHaveBeenCalledOnceWith(english);
  });

  it('should retain the current language when functional consent is revoked', () => {
    store.overrideSelector(getSelectedLanguage, english);
    effects.keepLanguageOnConsentRevocation$.subscribe();

    revoked$.next();

    expect(languageService.keepLanguageForTab).toHaveBeenCalledOnceWith(english);
  });
});
