import { importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { AccountFacade } from '../../../../../core/facades/account.facade';
import { ArticlesFacade } from '../../../../../core/facades/articles.facade';
import { Articles } from '../../../../../models/articles/articles.model';
import { ArticlesManagementComponent } from './articles-management.component';

describe('ArticlesManagementComponent', () => {
  const article: Articles = {
    id: 'a-1',
    headline_de: 'Anmeldung offen',
    headline_en: 'Registration open',
    description_de: '',
    description_en: '',
    creationDate: new Date(2026, 1, 10),
  };

  let fixture: ComponentFixture<ArticlesManagementComponent>;
  let articlesFacade: jasmine.SpyObj<ArticlesFacade>;

  beforeEach(async () => {
    articlesFacade = jasmine.createSpyObj<ArticlesFacade>(
      'ArticlesFacade',
      ['loadArticles', 'createArticle', 'deleteArticle'],
      { articles$: of([article]) }
    );
    const accountFacade = jasmine.createSpyObj<AccountFacade>('AccountFacade', ['getContentPictures']);
    accountFacade.getContentPictures.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [ArticlesManagementComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        provideFormlyCore(),
        importProvidersFrom(FormlyBootstrapModule),
        { provide: ArticlesFacade, useValue: articlesFacade },
        { provide: AccountFacade, useValue: accountFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ArticlesManagementComponent);
    fixture.detectChanges();
  });

  function element(): HTMLElement {
    return fixture.nativeElement;
  }

  function createToggle(): HTMLButtonElement {
    return element().querySelector('app-page-header button') as HTMLButtonElement;
  }

  function createSlot(): HTMLElement | null {
    return element().querySelector('app-articles-create');
  }

  it('should load the articles', () => {
    expect(articlesFacade.loadArticles).toHaveBeenCalledTimes(1);
  });

  it('should show the page header with the create button', () => {
    expect(element().querySelector('app-page-header h1')?.textContent).toBe('articles.management.title');
    expect(createToggle().textContent?.trim()).toBe('articles.management.create.title');
  });

  it('should list the articles of the facade', () => {
    const firstCell = element().querySelector('app-articles-list tbody td');

    expect(firstCell?.textContent?.trim()).toBe('Anmeldung offen');
  });

  it('should toggle the create form with the create button', () => {
    expect(createSlot()).toBeNull();

    createToggle().click();
    fixture.detectChanges();
    expect(createSlot()).not.toBeNull();

    createToggle().click();
    fixture.detectChanges();
    expect(createSlot()).toBeNull();
  });

  it('should hide the create form when it is canceled', () => {
    createToggle().click();
    fixture.detectChanges();

    const cancel = Array.from(createSlot()?.querySelectorAll<HTMLButtonElement>('button') ?? []).find(
      button => button.textContent?.trim() === 'general.cancel'
    );
    cancel?.click();
    fixture.detectChanges();

    expect(createSlot()).toBeNull();
  });
});
