import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AccountFacade } from '../../../../../../core/facades/account.facade';
import { NgbHighlight, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { BehaviorSubject, combineLatest, map, Observable, startWith, switchMap, take } from 'rxjs';

/**
 * Component for handling file deletion in the management section.
 * Provides functionality to delete files.
 */
@Component({
  selector: 'app-articles-file-deletion',
  standalone: true,
  templateUrl: './articles-file-deletion.component.html',
  styleUrls: ['./articles-file-deletion.component.scss'],
  imports: [CommonModule, ReactiveFormsModule, FormsModule, TranslateModule, NgbHighlight, NgbPaginationModule],
})
export class ArticlesFileDeletionComponent implements OnInit {
  faSort = 'bi-arrow-down-up';
  faSortUp = 'bi-arrow-up';
  faSortDown = 'bi-arrow-down';
  selectedFile: string = '';
  filteredFileList$!: Observable<string[]>;
  filesOnPage$!: Observable<string[]>;

  page = 1;
  pageSize = 10;
  collectionSize = 0;
  sortDirection: 'asc' | 'desc' | null = null;
  filter = new FormControl('', { nonNullable: true });
  private pageSubject = new BehaviorSubject<number>(1);
  private sortSubject = new BehaviorSubject<{ direction: 'asc' | 'desc' | null }>({
    direction: null,
  });

  constructor(
    private accountFacade: AccountFacade,
    private translateService: TranslateService
  ) {
    this.accountFacade.loadImageNameList();
  }

  ngOnInit(): void {
    this.filteredFileList$ = combineLatest([
      this.filter.valueChanges.pipe(startWith('')),
      this.sortSubject.asObservable(),
    ]).pipe(
      switchMap(([text, sortConfig]) => {
        // Reset to first page when filter or sort changes
        this.page = 1;
        this.pageSubject.next(1);
        const term = text.toLowerCase();
        return this.accountFacade.imageNameList$.pipe(
          map(list => (list ? Object.values(list) : [])),
          map(list => {
            // First filter
            let filteredList = list.filter(name => name.toLowerCase().includes(term));

            // Then sort
            if (sortConfig.direction) {
              filteredList = this.sortFiles(filteredList, sortConfig.direction);
            }

            this.collectionSize = filteredList.length;
            return filteredList;
          })
        );
      })
    );

    this.filesOnPage$ = combineLatest([this.filteredFileList$, this.pageSubject.asObservable()]).pipe(
      map(([files, currentPage]) => {
        const startIndex = (currentPage - 1) * this.pageSize;
        const endIndex = currentPage * this.pageSize;
        return files.slice(startIndex, endIndex);
      })
    );
  }

  /**
   * Delete the selected file to the server.
   */
  deleteFile(fileName: string): void {
    this.accountFacade
      .deleteFile(fileName)
      .pipe(take(1))
      .subscribe(() => {
        this.accountFacade.successfulFileDeletion(
          this.translateService.instant('articles.management.file-delete.status.successful')
        );
      });
  }

  onPageChange(page: number) {
    this.pageSubject.next(page);
  }

  onPageSizeChange() {
    this.page = 1;
    this.pageSubject.next(1);
  }

  sortRow() {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : this.sortDirection === 'desc' ? null : 'asc';
    this.sortSubject.next({
      direction: this.sortDirection,
    });
  }

  getSortIcon() {
    if (this.sortDirection === null) {
      return this.faSort;
    }
    return this.sortDirection === 'asc' ? this.faSortUp : this.faSortDown;
  }

  private sortFiles(files: string[], direction: 'asc' | 'desc'): string[] {
    return [...files].sort((a, b) => {
      const valueA = a.toLowerCase();
      const valueB = b.toLowerCase();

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
