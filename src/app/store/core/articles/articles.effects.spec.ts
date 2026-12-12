import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject, take, throwError, toArray } from 'rxjs';
import { Articles } from '../../../models/articles/articles.model';
import { ArticlesService } from '../../../services/articles/articles.service';
import { successMessage } from '../messages';
import {
  createArticle,
  createArticleSuccessful,
  loadArticles,
  loadArticlesFail,
  loadArticlesSuccessful,
} from './articles.actions';
import { ArticlesEffects } from './articles.effects';

describe('ArticlesEffects', () => {
  const article: Articles = {
    id: '1',
    headline_en: '',
    headline_de: '',
    description_en: '',
    description_de: '',
    creationDate: new Date(),
  };
  let actions$: ReplaySubject<Action>;
  let service: jasmine.SpyObj<ArticlesService>;
  let effects: ArticlesEffects;

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);
    service = jasmine.createSpyObj<ArticlesService>('ArticlesService', [
      'loadArticlesEntitiesList',
      'createArticle',
      'deleteArticle',
    ]);
    TestBed.configureTestingModule({
      providers: [ArticlesEffects, provideMockActions(() => actions$), { provide: ArticlesService, useValue: service }],
    });
    effects = TestBed.inject(ArticlesEffects);
  });

  it('should emit the created article and the success notification', done => {
    service.createArticle.and.returnValue(of(article));
    effects.createArticle$.pipe(take(2), toArray()).subscribe(actions => {
      expect(service.createArticle).toHaveBeenCalledOnceWith(article);
      expect(actions).toEqual([
        createArticleSuccessful({ entry: article }),
        successMessage({ message: 'articles.create.success' }),
      ]);
      done();
    });
    actions$.next(createArticle({ entry: article }));
  });

  it('should map a load failure and continue processing later loads', done => {
    const error = new HttpErrorResponse({ status: 500 });
    service.loadArticlesEntitiesList.and.returnValues(
      throwError(() => error),
      of([article])
    );
    effects.loadArticles$.pipe(take(2), toArray()).subscribe(actions => {
      expect(actions).toEqual([loadArticlesFail({ error }), loadArticlesSuccessful({ entities: [article] })]);
      done();
    });
    actions$.next(loadArticles());
    actions$.next(loadArticles());
  });
});
