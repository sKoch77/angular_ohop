import { registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/de';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';
import { AccountFacade } from '../../../../../core/facades/account.facade';
import { ConfigurationsFacade } from '../../../../../core/facades/configurations.facade';
import { Articles } from '../../../../../models/articles/articles.model';
import { ArticleListComponent } from './article-list.component';

describe('ArticleListComponent', () => {
  function article(id: string): Articles {
    return {
      id,
      headline_de: `Überschrift ${id}`,
      headline_en: `Headline ${id}`,
      description_de: `Beschreibung ${id}`,
      description_en: `Description ${id}`,
      creationDate: new Date(2026, 2, 15),
    };
  }

  let fixture: ComponentFixture<ArticleListComponent>;
  let articles$: BehaviorSubject<Articles[]>;

  // the articles show their creation date with the german locale
  beforeAll(() => registerLocaleData(localeDe));

  beforeEach(async () => {
    articles$ = new BehaviorSubject<Articles[]>([]);
    const accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['getSelectedLanguage']);
    accountFacade.getSelectedLanguage.and.returnValue(of({ id: 'de_DE', shortName: 'DE' }));

    await TestBed.configureTestingModule({
      imports: [ArticleListComponent],
      providers: [
        provideTranslateService(),
        { provide: AccountFacade, useValue: accountFacade },
        { provide: ConfigurationsFacade, useValue: { baseURL$: of('') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ArticleListComponent);
    fixture.componentRef.setInput('articles$', articles$.asObservable());
  });

  function render(articles: Articles[]): HTMLElement {
    articles$.next(articles);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  function indicators(element: HTMLElement): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('.carousel-indicators button'));
  }

  function slides(element: HTMLElement): HTMLElement[] {
    return Array.from(element.querySelectorAll<HTMLElement>('.carousel-inner .carousel-item'));
  }

  it('should show one slide per article', () => {
    const element = render([article('1'), article('2'), article('3')]);

    expect(slides(element).map(slide => slide.querySelector('app-article h4')?.textContent)).toEqual([
      'Überschrift 1',
      'Überschrift 2',
      'Überschrift 3',
    ]);
  });

  it('should activate the first slide', () => {
    const element = render([article('1'), article('2')]);

    expect(slides(element).map(slide => slide.classList.contains('active'))).toEqual([true, false]);
  });

  it('should provide an indicator for every slide', () => {
    const element = render([article('1'), article('2')]);

    expect(indicators(element).map(indicator => indicator.getAttribute('data-bs-slide-to'))).toEqual(['0', '1']);
    expect(indicators(element).map(indicator => indicator.getAttribute('aria-label'))).toEqual(['Slide 1', 'Slide 2']);
    indicators(element).forEach(indicator =>
      expect(indicator.getAttribute('data-bs-target')).toBe('#carouselArticlesControls')
    );
  });

  it('should mark the indicator of the first slide as current', () => {
    const element = render([article('1'), article('2')]);

    expect(indicators(element).map(indicator => indicator.classList.contains('active'))).toEqual([true, false]);
    expect(indicators(element).map(indicator => indicator.getAttribute('aria-current'))).toEqual(['true', null]);
  });

  it('should update the slides when the articles change', () => {
    const element = render([article('1')]);

    render([article('1'), article('2')]);

    expect(slides(element).length).toBe(2);
    expect(indicators(element).length).toBe(2);
  });

  it('should not show slides without articles', () => {
    const element = render([]);

    expect(slides(element)).toEqual([]);
    expect(indicators(element)).toEqual([]);
  });
});
