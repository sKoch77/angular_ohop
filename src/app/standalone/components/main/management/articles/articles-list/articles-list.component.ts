import { AsyncPipe, NgClass } from '@angular/common';
import { Component, OnInit, TemplateRef, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { ArticlesFacade } from '../../../../../../core/facades/articles.facade';

import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbHighlight, NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { BehaviorSubject, combineLatest, map, Observable, startWith, switchMap } from 'rxjs';
import { Articles } from '../../../../../../models/articles/articles.model';
import { ConfirmDialogComponent } from '../../../../general/confirm-dialog/confirm-dialog.component';
import { TranslateHtmlPipe } from '../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-articles-list',
  templateUrl: './articles-list.component.html',
  styleUrls: ['./articles-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    AsyncPipe,
    NgClass,
    ReactiveFormsModule,
    FormsModule,
    NgbHighlight,
    NgbPaginationModule,
    ConfirmDialogComponent,
    TranslatePipe,
    TranslateHtmlPipe,
  ],
})
export class ArticlesListComponent implements OnInit {
  private articlesFacade = inject(ArticlesFacade);
  private modalService = inject(NgbModal);

  readonly articles$ = input.required<Observable<Articles[]>>();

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

  selectedArticle!: Articles;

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
        return this.articles$().pipe(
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

  /** Opens a modal dialog with the given template and sets the selected article. */
  open(content: TemplateRef<unknown>, article: Articles): void {
    this.modalService.open(content, { centered: true });
    this.selectedArticle = article;
  }

  confirmArticleDeletion(confirmed: boolean): void {
    if (confirmed && this.selectedArticle?.id) {
      this.articlesFacade.deleteArticle(this.selectedArticle.id);
    }
    this.modalService.dismissAll();
  }
}
