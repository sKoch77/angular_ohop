import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityState } from '@ngrx/entity';

import { HttpError } from '../../../models/http-error/http-error.model';
import { setErrorOn, setLoadingOn, unsetLoadingAndErrorOn } from '../../../utils/ngrx-creators';
import { Articles } from '../../../models/articles/articles.model';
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

export const articlesAdapter = createEntityAdapter<Articles>({
  selectId: article => article.id,
});

export interface ArticlesState extends EntityState<Articles> {
  loading: boolean;
  error: HttpError | undefined;
}

export const initialState: ArticlesState = articlesAdapter.getInitialState({ loading: false, error: undefined });

export const articlesReducer = createReducer(
  initialState,
  setLoadingOn(loadArticles, createArticle, deleteArticle),
  unsetLoadingAndErrorOn(loadArticlesSuccessful, createArticleSuccessful, deleteArticleSuccessful),
  setErrorOn(loadArticlesFail, createArticleFail, deleteArticleFail),
  on(loadArticlesSuccessful, (state, action): ArticlesState => {
    const data = action.payload.entities as Articles[];
    return articlesAdapter.addMany(data, state);
  }),
  on(createArticleSuccessful, (state, action): ArticlesState => {
    const existingEntries = Object.values(state.entities).filter((entry): entry is Articles => entry !== undefined);
    return articlesAdapter.setAll([action.payload.entry, ...existingEntries], state);
  }),
  on(deleteArticleSuccessful, (state, action): ArticlesState => {
    const id = action.payload.id;
    return articlesAdapter.removeOne(id, state);
  })
);
