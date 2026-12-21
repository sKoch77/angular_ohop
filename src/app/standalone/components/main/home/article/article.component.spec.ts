import { registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/de';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { AccountFacade } from '../../../../../core/facades/account.facade';
import { ConfigurationsFacade } from '../../../../../core/facades/configurations.facade';
import { Articles } from '../../../../../models/articles/articles.model';
import { Language } from '../../../../../models/configurations/configurations.model';
import { ArticleComponent } from './article.component';

describe('ArticleComponent', () => {
  const longDescription = 'a'.repeat(240) + 'bbbbbbbbbbcccccccccc';
  const article: Articles = {
    id: 'article-1',
    headline_de: 'Anmeldung <b>geöffnet</b>',
    headline_en: 'Registration <b>open</b>',
    description_de: 'Jetzt anmelden',
    description_en: 'Register now',
    image_url: 'teaser.jpg',
    creationDate: new Date(2026, 2, 15),
  };

  let fixture: ComponentFixture<ArticleComponent>;
  let selectedLanguage$: BehaviorSubject<Language>;

  beforeAll(() => registerLocaleData(localeDe));

  beforeEach(async () => {
    selectedLanguage$ = new BehaviorSubject<Language>({ id: 'de_DE', shortName: 'DE' });
    const accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['getSelectedLanguage']);
    accountFacade.getSelectedLanguage.and.returnValue(selectedLanguage$.asObservable());

    await TestBed.configureTestingModule({
      imports: [ArticleComponent],
      providers: [
        provideTranslateService(),
        { provide: AccountFacade, useValue: accountFacade },
        { provide: ConfigurationsFacade, useValue: { baseURL$: of('') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ArticleComponent);
  });

  function render(value: Articles = article): HTMLElement {
    fixture.componentRef.setInput('article', value);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function description(element: HTMLElement): string | undefined {
    return element.querySelector('p')?.textContent ?? undefined;
  }

  function toggleButton(element: HTMLElement): HTMLButtonElement {
    return element.querySelector('button') as HTMLButtonElement;
  }

  function click(button: HTMLButtonElement): void {
    button.click();
    fixture.detectChanges();
  }

  describe('language', () => {
    it('should show the german headline as html and the german description', () => {
      const element = render();

      expect(element.querySelector('h4')?.innerHTML).toBe('Anmeldung <b>geöffnet</b>');
      expect(description(element)).toBe('Jetzt anmelden');
    });

    it('should show the english headline and description for the english language', () => {
      selectedLanguage$.next({ id: 'en_US', shortName: 'EN' });
      const element = render();

      expect(element.querySelector('h4')?.textContent).toBe('Registration open');
      expect(description(element)).toBe('Register now');
    });

    it('should follow language changes', () => {
      const element = render();

      selectedLanguage$.next({ id: 'en_US', shortName: 'EN' });
      fixture.detectChanges();

      expect(description(element)).toBe('Register now');
    });
  });

  it('should show the creation date in german', () => {
    expect(render().querySelector('.date')?.textContent).toBe('15. März 2026');
  });

  describe('details', () => {
    it('should show the complete description with up to 250 symbols', () => {
      const exactLength = 'x'.repeat(250);

      expect(description(render({ ...article, description_de: exactLength }))).toBe(exactLength);
    });

    it('should shorten longer descriptions', () => {
      expect(description(render({ ...article, description_de: longDescription }))).toBe(
        'a'.repeat(240) + 'bbbbbbbbbb... '
      );
    });

    it('should hide the image in the preview', () => {
      const element = render();

      expect(element.querySelector('app-image')).toBeNull();
      expect(toggleButton(element).textContent?.trim()).toBe('accommodations.card.description.link.show-more');
    });

    it('should show the complete description and the image after clicking show more', () => {
      const element = render({ ...article, description_de: longDescription });

      click(toggleButton(element));

      expect(description(element)).toBe(longDescription);
      expect(element.querySelector('app-image img')?.getAttribute('src')).toBe('assets/img/content/teaser.jpg');
      expect(toggleButton(element).textContent?.trim()).toBe('accommodations.card.description.link.show-less');
    });

    it('should not show an image for articles without image', () => {
      const element = render({ ...article, image_url: undefined });

      click(toggleButton(element));

      expect(element.querySelector('app-image')).toBeNull();
    });

    it('should return to the preview after clicking show less', () => {
      const element = render({ ...article, description_de: longDescription });
      click(toggleButton(element));

      click(toggleButton(element));

      expect(description(element)).toBe('a'.repeat(240) + 'bbbbbbbbbb... ');
      expect(element.querySelector('app-image')).toBeNull();
    });
  });
});
