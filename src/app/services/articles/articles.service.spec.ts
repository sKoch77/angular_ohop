import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { ArticlesListData } from '../../models/articles/articles.interface';
import { Articles } from '../../models/articles/articles.model';
import { ApiService } from '../api.service';
import { ArticlesService } from './articles.service';

describe('ArticlesService', () => {
  function article(id: string, creationDate: string): Articles {
    return {
      id,
      headline_en: `Headline ${id}`,
      headline_de: `Überschrift ${id}`,
      description_en: `Description ${id}`,
      description_de: `Beschreibung ${id}`,
      creationDate: new Date(creationDate),
    };
  }

  let service: ArticlesService;
  let apiService: jasmine.SpyObj<ApiService>;

  beforeEach(() => {
    apiService = jasmine.createSpyObj<ApiService>('ApiService', ['get', 'post', 'delete']);

    TestBed.configureTestingModule({
      providers: [{ provide: ApiService, useValue: apiService }],
    });

    service = TestBed.inject(ArticlesService);
  });

  describe('loadArticlesEntitiesList', () => {
    it('should load the articles sorted by creation date, newest first', async () => {
      const oldest = article('1', '2025-01-10T10:00:00Z');
      const newest = article('2', '2026-11-30T08:00:00Z');
      const middle = article('3', '2026-03-15T12:00:00Z');
      apiService.get.and.returnValue(of({ data: [oldest, newest, middle] }));

      const articles = await firstValueFrom(service.loadArticlesEntitiesList());

      expect(articles.map(a => a.id)).toEqual(['2', '3', '1']);
      expect(apiService.get).toHaveBeenCalledOnceWith('/articles');
    });

    it('should return an empty list when the response contains no article list', async () => {
      apiService.get.and.returnValue(of({ error: 'not found' } as unknown as ArticlesListData));

      expect(await firstValueFrom(service.loadArticlesEntitiesList())).toEqual([]);
    });
  });

  it('should load a single article by id', async () => {
    const entry = article('1', '2026-01-01T00:00:00Z');
    apiService.get.and.returnValue(of(entry));

    expect(await firstValueFrom(service.getArticle('1'))).toEqual(entry);
    expect(apiService.get).toHaveBeenCalledOnceWith('/articles/1');
  });

  it('should create an article and return the created article', async () => {
    const entry = article('1', '2026-01-01T00:00:00Z');
    apiService.post.and.returnValue(of({ data: entry }));

    expect(await firstValueFrom(service.createArticle(entry))).toEqual(entry);
    expect(apiService.post).toHaveBeenCalledOnceWith('/articles', entry);
  });

  it('should delete an article by id', async () => {
    apiService.delete.and.returnValue(of('1'));

    expect(await firstValueFrom(service.deleteArticle('1'))).toBe('1');
    expect(apiService.delete).toHaveBeenCalledOnceWith('/articles/1');
  });
});
