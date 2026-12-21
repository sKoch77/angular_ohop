import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { ArticlesState } from '../../store/core/articles/articles.reducer';
import { getArticles } from '../../store/core/articles/articles.selectors';
import { createArticle, deleteArticle, loadArticles } from '../../store/core/articles';
import { Articles } from '../../models/articles/articles.model';

@Injectable({ providedIn: 'root' })
export class ArticlesFacade {
  private store = inject<Store<{ articles: ArticlesState }>>(Store);

  articles$ = this.store.pipe(select(getArticles));

  loadArticles() {
    this.store.dispatch(loadArticles());
  }

  createArticle(entry: Articles) {
    this.store.dispatch(createArticle({ entry }));
  }

  deleteArticle(id: string) {
    this.store.dispatch(deleteArticle({ id }));
  }
}
