import { HttpErrorResponse } from '@angular/common/http';
import { Articles } from '../../../models/articles/articles.model';
import {
  createArticleSuccessful,
  deleteArticleSuccessful,
  loadArticles,
  loadArticlesFail,
  loadArticlesSuccessful,
} from './articles.actions';
import { articlesReducer, initialState } from './articles.reducer';
import { getArticle, getArticles } from './articles.selectors';

describe('articlesReducer and selectors', () => {
  const first: Articles = {
    id: '1',
    headline_en: 'First',
    headline_de: 'Erster',
    description_en: '',
    description_de: '',
    creationDate: new Date(),
  };
  const second: Articles = { ...first, id: '2', headline_en: 'Second' };

  it('should accumulate loaded articles, prepend a new article and remove a deleted article', () => {
    let state = articlesReducer(initialState, loadArticlesSuccessful({ entities: [first] }));
    state = articlesReducer(state, loadArticlesSuccessful({ entities: [second] }));
    state = articlesReducer(state, createArticleSuccessful({ entry: { ...first, id: '3' } }));
    expect(getArticles({ articles: state }).map(article => article.id)).toEqual(['3', '1', '2']);
    expect(getArticle('2')({ articles: state })).toEqual(second);

    state = articlesReducer(state, deleteArticleSuccessful({ id: '2' }));
    expect(getArticle('2')({ articles: state })).toBeUndefined();
  });

  it('should expose loading and preserve an error until a successful request', () => {
    const error = new HttpErrorResponse({ status: 500 });
    const loading = articlesReducer(initialState, loadArticles());
    const failed = articlesReducer(loading, loadArticlesFail({ error }));
    const recovered = articlesReducer(failed, loadArticlesSuccessful({ entities: [] }));

    expect(loading.loading).toBeTrue();
    expect(failed.loading).toBeFalse();
    expect(failed.error).toEqual(error);
    expect(recovered.error).toBeUndefined();
  });
});
