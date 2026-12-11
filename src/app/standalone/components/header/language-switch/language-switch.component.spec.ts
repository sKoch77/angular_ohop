import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { AccountFacade } from '../../../../core/facades/account.facade';
import { Language } from '../../../../models/configurations/configurations.model';
import { LanguageSwitchComponent } from './language-switch.component';

describe('LanguageSwitchComponent', () => {
  const languages: Language[] = [{ id: 'en_US' }, { id: 'de_DE' }];

  let fixture: ComponentFixture<LanguageSwitchComponent>;
  let selectedLanguage$: BehaviorSubject<Language | undefined>;
  let accountFacade: jasmine.SpyObj<AccountFacade>;

  beforeEach(async () => {
    selectedLanguage$ = new BehaviorSubject<Language | undefined>({ id: 'en_US' });
    accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['setLanguage'], {
      selectedLanguage$: selectedLanguage$ as AccountFacade['selectedLanguage$'],
      languages$: of(languages),
    });

    await TestBed.configureTestingModule({
      imports: [LanguageSwitchComponent, TranslateModule.forRoot()],
      providers: [{ provide: AccountFacade, useValue: accountFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(LanguageSwitchComponent);
    fixture.detectChanges();
  });

  function select(): HTMLSelectElement {
    return fixture.nativeElement.querySelector('select');
  }

  it('should offer all configured languages with translated names', () => {
    const options = Array.from(select().options);

    expect(options.map(option => option.value)).toEqual(['en_US', 'de_DE']);
    expect(options.map(option => option.textContent?.trim())).toEqual(['en_US', 'de_DE']);
  });

  it('should preselect the current language', () => {
    expect(select().value).toBe('en_US');
  });

  it('should preselect the current language when it is the last one', () => {
    selectedLanguage$.next({ id: 'de_DE' });
    fixture.detectChanges();

    expect(select().value).toBe('de_DE');
  });

  it('should switch to the selected language', () => {
    select().value = 'de_DE';
    select().dispatchEvent(new Event('change'));

    expect(accountFacade.setLanguage).toHaveBeenCalledOnceWith({ id: 'de_DE' });
  });

  it('should not render the switch before the current language is known', () => {
    selectedLanguage$.next(undefined);
    fixture.detectChanges();

    expect(select()).toBeNull();
  });
});
