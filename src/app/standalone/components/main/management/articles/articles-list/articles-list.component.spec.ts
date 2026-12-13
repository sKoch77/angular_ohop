import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { ArticlesFacade } from '../../../../../../core/facades/articles.facade';
import { Articles } from '../../../../../../models/articles/articles.model';
import { ArticlesListComponent } from './articles-list.component';

describe('ArticlesListComponent', () => {
  function article(id: string, headline_de: string, headline_en: string, creationDate: Date): Articles {
    return { id, headline_de, headline_en, description_de: '', description_en: '', creationDate };
  }

  const registration = article('a-1', 'Anmeldung offen', 'Registration open', new Date(2026, 1, 10));
  const results = article('a-2', 'Ergebnisse online', 'Results online', new Date(2026, 5, 6));
  const camp = article('a-3', 'Camp', 'Training camp', new Date(2025, 11, 24));

  let fixture: ComponentFixture<ArticlesListComponent>;
  let articlesFacade: jasmine.SpyObj<ArticlesFacade>;
  let articles$: BehaviorSubject<Articles[]>;
  let modalService: NgbModal;

  beforeEach(async () => {
    articles$ = new BehaviorSubject<Articles[]>([registration, results, camp]);
    articlesFacade = jasmine.createSpyObj<ArticlesFacade>('ArticlesFacade', ['deleteArticle']);

    await TestBed.configureTestingModule({
      imports: [ArticlesListComponent],
      providers: [provideTranslateService(), { provide: ArticlesFacade, useValue: articlesFacade }],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(ArticlesListComponent);
    fixture.componentRef.setInput('articles$', articles$);
    fixture.detectChanges();
  });

  afterEach(() => modalService.dismissAll());

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function rows(): string[][] {
    return Array.from(element().querySelectorAll('tbody tr')).map(row =>
      Array.from(row.querySelectorAll('td'))
        .slice(0, 2)
        .map(cell => cell.textContent?.trim() ?? '')
    );
  }

  function headlines(): string[] {
    return rows().map(row => row[0]);
  }

  function search(term: string): void {
    const input = element().querySelector('#table-filtering-search') as HTMLInputElement;
    input.value = term;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function header(index: number): HTMLElement {
    return element().querySelectorAll<HTMLElement>('thead th')[index];
  }

  function clickHeader(index: number): void {
    header(index).click();
    fixture.detectChanges();
  }

  function clickDelete(rowIndex: number): void {
    const row = element().querySelectorAll('tbody tr')[rowIndex];
    (row.querySelector('button[title="general.delete"]') as HTMLButtonElement).click();
    TestBed.inject(ApplicationRef).tick();
  }

  function modal(): HTMLElement | null {
    return document.querySelector('ngb-modal-window');
  }

  function clickModalButton(text: string): void {
    const button = Array.from(modal()?.querySelectorAll<HTMLButtonElement>('button') ?? []).find(
      candidate => candidate.textContent?.trim() === text
    );
    button?.click();
    TestBed.inject(ApplicationRef).tick();
  }

  describe('table', () => {
    it('should show the german headline and the formatted creation date of every article', () => {
      expect(rows()).toEqual([
        ['Anmeldung offen', '10.2.2026'],
        ['Ergebnisse online', '6.6.2026'],
        ['Camp', '24.12.2025'],
      ]);
    });

    it('should show a hint when there are no articles', () => {
      articles$.next([]);
      fixture.detectChanges();

      expect(rows()).toEqual([['general.table.elements.not-found']]);
    });
  });

  describe('filter', () => {
    it('should filter by the german headline case-insensitively', () => {
      search('ERGEBNIS');

      expect(headlines()).toEqual(['Ergebnisse online']);
    });

    it('should filter by the english headline', () => {
      search('training');

      expect(headlines()).toEqual(['Camp']);
    });

    it('should show a hint when nothing matches', () => {
      search('Sponsor');

      expect(rows()).toEqual([['general.table.elements.not-found']]);
    });
  });

  describe('sorting', () => {
    it('should sort by headline ascending, descending and back to the original order', () => {
      clickHeader(0);
      expect(headlines()).toEqual(['Anmeldung offen', 'Camp', 'Ergebnisse online']);

      clickHeader(0);
      expect(headlines()).toEqual(['Ergebnisse online', 'Camp', 'Anmeldung offen']);

      clickHeader(0);
      expect(headlines()).toEqual(['Anmeldung offen', 'Ergebnisse online', 'Camp']);
    });

    it('should sort by creation date', () => {
      clickHeader(1);

      expect(headlines()).toEqual(['Camp', 'Anmeldung offen', 'Ergebnisse online']);
      expect(header(1).querySelector('i')?.classList).toContain('bi-arrow-up');
      expect(header(0).querySelector('i')?.classList).toContain('bi-arrow-down-up');
    });
  });

  describe('pagination', () => {
    beforeEach(() => {
      articles$.next(
        Array.from({ length: 12 }, (_, index) =>
          article(`a-${index}`, `Artikel ${String(index + 1).padStart(2, '0')}`, '', new Date(2026, 0, 1))
        )
      );
      fixture.detectChanges();
    });

    it('should show ten articles per page', () => {
      expect(headlines().length).toBe(10);
    });

    it('should show more articles per page after changing the page size', () => {
      const select = element().querySelector('select.select-page-size') as HTMLSelectElement;
      select.selectedIndex = 2;
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(headlines().length).toBe(12);
    });
  });

  describe('deletion', () => {
    beforeEach(() => {
      const translateService = TestBed.inject(TranslateService);
      translateService.setTranslation('de_DE', {
        'articles.management.delete.confirmation.modal.question': 'Artikel {{title}} löschen?',
      });
      translateService.use('de_DE');
    });

    it('should ask for confirmation with the headline of the article', () => {
      clickDelete(2);

      expect(modal()?.querySelector('.modal-body p')?.textContent).toBe('Artikel Camp löschen?');
    });

    it('should delete the article after confirming', () => {
      clickDelete(2);

      clickModalButton('general.yes');

      expect(articlesFacade.deleteArticle).toHaveBeenCalledOnceWith('a-3');
      expect(modal()).toBeNull();
    });

    it('should not delete the article when declining', () => {
      clickDelete(2);

      clickModalButton('general.no');

      expect(articlesFacade.deleteArticle).not.toHaveBeenCalled();
      expect(modal()).toBeNull();
    });
  });
});
