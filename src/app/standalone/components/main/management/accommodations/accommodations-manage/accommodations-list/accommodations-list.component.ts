import { AsyncPipe, NgClass } from '@angular/common';
import { Component, OnInit, TemplateRef, ChangeDetectionStrategy, input, inject } from '@angular/core';

import { BehaviorSubject, combineLatest, map, Observable, startWith, switchMap } from 'rxjs';

import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbHighlight, NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { AccommodationsFacade } from '../../../../../../../core/facades/accommodations.facade';
import { Accommodations } from '../../../../../../../models/accommodations/accommodations.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { AccommodationsUpdateComponent } from '../accommodations-update/accommodations-update.component';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-accommodations-list',
  templateUrl: './accommodations-list.component.html',
  styleUrls: ['./accommodations-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    AsyncPipe,
    NgClass,
    ReactiveFormsModule,
    FormsModule,
    NgbHighlight,
    NgbPaginationModule,
    TranslatePipe,
    TranslateHtmlPipe,
    AccommodationsUpdateComponent,
    ConfirmDialogComponent,
  ],
})
export class AccommodationsListComponent implements OnInit {
  private modalService = inject(NgbModal);
  private accommodationsFacade = inject(AccommodationsFacade);

  readonly accommodations$ = input.required<Observable<Accommodations[]>>();

  filteredAccommodations$!: Observable<Accommodations[]>;
  accommodationsOnPage$!: Observable<Accommodations[]>;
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
  selectedAccommodation?: Accommodations;
  openUpdateSlot = false;

  ngOnInit(): void {
    this.filteredAccommodations$ = combineLatest([
      this.filter.valueChanges.pipe(startWith('')),
      this.sortSubject.asObservable(),
    ]).pipe(
      switchMap(([text, sortConfig]) => {
        // Reset to first page when filter or sort changes
        this.page = 1;
        this.pageSubject.next(1);
        const term = text.toLowerCase();
        return this.accommodations$().pipe(
          map(list => list || []),
          map(list => {
            // First filter
            let filteredList = list.filter(
              accommodation =>
                accommodation.name.toLowerCase().includes(term) ||
                accommodation.address.city.toLowerCase().includes(term)
            );

            // Then sort
            if (sortConfig.field && sortConfig.direction) {
              filteredList = this.sortAccommodations(filteredList, sortConfig.field, sortConfig.direction);
            }

            this.collectionSize = filteredList.length;
            return filteredList;
          })
        );
      })
    );

    this.accommodationsOnPage$ = combineLatest([this.filteredAccommodations$, this.pageSubject.asObservable()]).pipe(
      map(([accommodations, currentPage]) => {
        const startIndex = (currentPage - 1) * this.pageSize;
        const endIndex = currentPage * this.pageSize;
        return accommodations.slice(startIndex, endIndex);
      })
    );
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

  open(content: TemplateRef<unknown>, accommodation: Accommodations): void {
    this.modalService.open(content, { centered: true });
    this.selectedAccommodation = accommodation;
  }

  triggerUpdateSlot(accommodation?: Accommodations) {
    this.openUpdateSlot = !this.openUpdateSlot;
    this.selectedAccommodation = accommodation;
  }

  private sortAccommodations(
    accommodations: Accommodations[],
    field: string,
    direction: 'asc' | 'desc'
  ): Accommodations[] {
    return [...accommodations].sort((a, b) => {
      let valueA: string;
      let valueB: string;

      if (field === 'name') {
        valueA = a.name.toLowerCase();
        valueB = b.name.toLowerCase();
      } else if (field === 'address') {
        valueA = a.address.city.toLowerCase();
        valueB = b.address.city.toLowerCase();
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

  confirmAccommodationDeletion(confirmed: boolean): void {
    if (confirmed && this.selectedAccommodation) {
      this.accommodationsFacade.deleteAccommodation(this.selectedAccommodation.id);
    }
    this.modalService.dismissAll();
  }
}
