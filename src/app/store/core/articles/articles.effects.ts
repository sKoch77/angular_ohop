import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, mergeMap } from 'rxjs/operators';
import { mapErrorToAction } from '../../../utils/operators';
import { successMessage } from '../messages';
import { ArticlesService } from '../../../services/articles/articles.service';
import {
  createArticle,
  createArticleFail,
  createArticleSuccessful,
  deleteArticle,
  deleteArticleFail,
  deleteArticleSuccessful,
  loadArticles,
  loadArticlesFail,
  loadArticlesSuccessful,
} from './articles.actions';

@Injectable()
export class ArticlesEffects {
  private actions$ = inject(Actions);
  private articlesService = inject(ArticlesService);

  loadArticles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadArticles),
      switchMap(() =>
        this.articlesService.loadArticlesEntitiesList().pipe(
          map(entities => loadArticlesSuccessful({ entities })),
          mapErrorToAction(loadArticlesFail)
        )
      )
    )
  );

  createArticle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createArticle),
      map(data => data.payload),
      switchMap(payload =>
        this.articlesService.createArticle(payload.entry).pipe(
          mergeMap(entry => [
            createArticleSuccessful({ entry }),
            successMessage({ message: 'articles.create.success' }),
          ]),
          mapErrorToAction(createArticleFail)
        )
      )
    )
  );

  deleteArticle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteArticle),
      map(data => data.payload),
      switchMap(payload =>
        this.articlesService.deleteArticle(payload.id).pipe(
          mergeMap(() => [
            deleteArticleSuccessful({ id: payload.id }),
            successMessage({ message: 'articles.delete.success' }),
          ]),
          mapErrorToAction(deleteArticleFail)
        )
      )
    )
  );
}
