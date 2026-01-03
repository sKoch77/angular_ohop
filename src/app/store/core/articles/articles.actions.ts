import { createAction } from '@ngrx/store';
import { payload } from '../../../utils/ngrx-creators';
import { HttpError } from '../../../models/http-error/http-error.model';
import { Articles } from '../../../models/articles/articles.model';

export const loadArticles = createAction('[DB Event Action] Get all article entities');

export const loadArticlesSuccessful = createAction(
  '[DB Event Action] Get all article entities Successful',
  payload<{ entities: Articles[] }>()
);

export const loadArticlesFail = createAction(
  '[DB Event Action] Get all article entities Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const createArticle = createAction('[DB Event Action] Create article', payload<{ entry: Articles }>());

export const createArticleSuccessful = createAction(
  '[DB Event Action] Create article Successful',
  payload<{ entry: Articles }>()
);

export const createArticleFail = createAction(
  '[DB Event Action] Create article Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const deleteArticle = createAction('[DB Event Action] Delete article', payload<{ id: string }>());

export const deleteArticleSuccessful = createAction(
  '[DB Event Action] Delete article Successful',
  payload<{ id: string }>()
);

export const deleteArticleFail = createAction(
  '[DB Event Action] Delete article Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);
