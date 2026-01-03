import { articlesAdapter, ArticlesState } from './articles.reducer';

import { createSelector } from '@ngrx/store';

const getArticlesState = (state: { articles: ArticlesState }) => {
  return state.articles;
};

const { selectAll } = articlesAdapter.getSelectors(getArticlesState);

export const getArticles = createSelector(selectAll, allArticles => allArticles);

export const getArticle = (entryID: string) =>
  createSelector(selectAll, entities => entities?.find(r => r.id === entryID));
