import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Articles } from '../../models/articles/articles.model';
import { ArticlesData, ArticlesListData } from '../../models/articles/articles.interface';
import { ApiService } from '../api.service';

@Injectable({ providedIn: 'root' })
export class ArticlesService {
  private apiService = inject(ApiService);

  loadArticlesEntitiesList(): Observable<Articles[]> {
    return this.apiService
      .get<ArticlesListData>('/articles')
      .pipe(
        map(result =>
          Array.isArray(result.data)
            ? result.data.sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime())
            : []
        )
      );
  }

  getArticle(id: string): Observable<Articles> {
    return this.apiService.get<Articles>('/articles/'.concat(id));
  }

  createArticle(entry: Articles): Observable<Articles> {
    return this.apiService.post<ArticlesData>('/articles', entry).pipe(map(result => result.data));
  }

  deleteArticle(id: string): Observable<string> {
    return this.apiService.delete<string>('/articles/'.concat(id));
  }
}
