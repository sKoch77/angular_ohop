import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ArticlesFacade } from '../../../../../../core/facades/articles.facade';

import { combineLatest, map, Observable, startWith, switchMap, BehaviorSubject } from 'rxjs';
import { Articles } from '../../../../../../models/articles/articles.model';
import { TranslateModule } from '@ngx-translate/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbHighlight, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-articles-list',
  standalone: true,
  templateUrl: './articles-list.component.html',
  styleUrls: ['./articles-list.component.scss'],
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NgbHighlight, NgbPaginationModule, TranslateModule],
})
export class ArticlesListComponent implements OnInit {
  @Input() articles$!: Observable<Articles[]>;

  filteredArticles$!: Observable<Articles[]>;
  articlesOnPage$!: Observable<Articles[]>;
  page = 1;
  pageSize = 10;
  collectionSize = 0;
  faSort = 'bi-arrow-down-up';
  faSortUp = 'bi-arrow-up';
  faSortDown = 'bi-arrow-down';
  filter = new FormControl('', { nonNullable: true });
  private pageSubject = new BehaviorSubject<number>(1);
  private sortSubject = new BehaviorSubject<{ field: string; direction: 'asc' | 'desc' | null }>({
    field: '',
    direction: null,
  });

  // Sorting state
  sortField = '';
  sortDirection: 'asc' | 'desc' | null = null;

  constructor(private articlesFacade: ArticlesFacade) {}

  ngOnInit(): void {
    this.filteredArticles$ = combineLatest([
      this.filter.valueChanges.pipe(startWith('')),
      this.sortSubject.asObservable(),
    ]).pipe(
      switchMap(([text, sortConfig]) => {
        // Reset to first page when filter or sort changes
        this.page = 1;
        this.pageSubject.next(1);
        const term = text.toLowerCase();
        return this.articles$.pipe(
          map(list => list || []),
          map(list => {
            // First filter
            let filteredList = list.filter(
              article =>
                article.headline_de.toLowerCase().includes(term) || article.headline_en.toLowerCase().includes(term)
            );

            // Then sort
            if (sortConfig.field && sortConfig.direction) {
              filteredList = this.sortArticles(filteredList, sortConfig.field, sortConfig.direction);
            }

            this.collectionSize = filteredList.length;
            return filteredList;
          })
        );
      })
    );

    this.articlesOnPage$ = combineLatest([this.filteredArticles$, this.pageSubject.asObservable()]).pipe(
      map(([articles, currentPage]) => {
        const startIndex = (currentPage - 1) * this.pageSize;
        const endIndex = currentPage * this.pageSize;
        return articles.slice(startIndex, endIndex);
      })
    );
  }

  transformDate(date: Date): string {
    return new Date(date).toLocaleDateString('de-DE');
  }

  deleteArticle(id: string) {
    this.articlesFacade.deleteArticle(id);
  }

  onPageChange(page: number) {
    this.pageSubject.next(page);
  }

  onPageSizeChange() {
    this.page = 1;
    this.pageSubject.next(1);
  }

  sortBy(field: string) {
    if (this.sortField === field) {
      // Toggle sort direction
      if (this.sortDirection === 'asc') {
        this.sortDirection = 'desc';
      } else if (this.sortDirection === 'desc') {
        this.sortDirection = null;
        this.sortField = '';
      } else {
        this.sortDirection = 'asc';
      }
    } else {
      // New field
      this.sortField = field;
      this.sortDirection = 'asc';
    }

    this.sortSubject.next({ field: this.sortField, direction: this.sortDirection });
  }

  getSortIcon(field: string) {
    if (this.sortField !== field || this.sortDirection === null) {
      return this.faSort;
    }
    return this.sortDirection === 'asc' ? this.faSortUp : this.faSortDown;
  }

  private sortArticles(articles: Articles[], field: string, direction: 'asc' | 'desc'): Articles[] {
    return [...articles].sort((a, b) => {
      let valueA: string | Date;
      let valueB: string | Date;

      if (field === 'headline') {
        valueA = a.headline_de.toLowerCase();
        valueB = b.headline_de.toLowerCase();
      } else if (field === 'creationDate') {
        valueA = new Date(a.creationDate);
        valueB = new Date(b.creationDate);
      } else {
        return 0;
      }

      if (valueA < valueB) {
        return direction === 'asc' ? -1 : 1;
      }
      if (valueA > valueB) {
        return direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }
}
