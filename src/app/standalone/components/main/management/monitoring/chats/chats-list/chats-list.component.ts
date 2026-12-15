import { Component, OnInit, ChangeDetectionStrategy, input } from '@angular/core';
import { AsyncPipe, NgClass } from '@angular/common';

import { combineLatest, map, Observable, startWith, switchMap, BehaviorSubject } from 'rxjs';

import { TranslatePipe } from '@ngx-translate/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbHighlight, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { ChatEntry } from '../../../../../../../models/chats/chat-entry.model';

@Component({
  selector: 'app-chats-list',
  templateUrl: './chats-list.component.html',
  styleUrls: ['./chats-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [AsyncPipe, NgClass, ReactiveFormsModule, FormsModule, NgbHighlight, NgbPaginationModule, TranslatePipe],
})
export class ChatsListComponent implements OnInit {
  readonly chats$ = input.required<Observable<ChatEntry[]>>();

  filteredChats$!: Observable<ChatEntry[]>;
  chatsOnPage$!: Observable<ChatEntry[]>;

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

  ngOnInit(): void {
    this.filteredChats$ = combineLatest([
      this.filter.valueChanges.pipe(startWith('')),
      this.sortSubject.asObservable(),
    ]).pipe(
      switchMap(([text, sortConfig]) => {
        // Reset to first page when filter or sort changes
        this.page = 1;
        this.pageSubject.next(1);
        const term = text.toLowerCase();
        return this.chats$().pipe(
          map(list => list || []),
          map(list => {
            // First filter
            let filteredList = list.filter(chat => chat.content.toLowerCase().includes(term));

            // Then sort
            if (sortConfig.field && sortConfig.direction) {
              filteredList = this.sortChats(filteredList, sortConfig.field, sortConfig.direction);
            }

            this.collectionSize = filteredList.length;
            return filteredList;
          })
        );
      })
    );

    this.chatsOnPage$ = combineLatest([this.filteredChats$, this.pageSubject.asObservable()]).pipe(
      map(([chats, currentPage]) => {
        const startIndex = (currentPage - 1) * this.pageSize;
        const endIndex = currentPage * this.pageSize;
        return chats.slice(startIndex, endIndex);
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

  private sortChats(chats: ChatEntry[], field: string, direction: 'asc' | 'desc'): ChatEntry[] {
    return [...chats].sort((a, b) => {
      let valueA: string | Date;
      let valueB: string | Date;

      if (field === 'content') {
        valueA = a.content.toLowerCase();
        valueB = b.content.toLowerCase();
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
