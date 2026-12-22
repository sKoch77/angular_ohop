import { AsyncPipe, NgClass } from '@angular/common';
import { Component, OnInit, TemplateRef, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbHighlight, NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { BehaviorSubject, combineLatest, map, Observable, startWith, switchMap } from 'rxjs';
import { AuthFacade } from '../../../../../../core/facades/auth.facade';
import { KeycloakUser } from '../../../../../../models/keycloak/keycloak-user.interface';
import { ConfirmDialogComponent } from '../../../../general/confirm-dialog/confirm-dialog.component';
import { UserRoleUpdateComponent } from '../user-role-update/user-role-update.component';
import { TranslateHtmlPipe } from '../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss'],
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
    ConfirmDialogComponent,
    UserRoleUpdateComponent,
  ],
})
export class UserListComponent implements OnInit {
  private authFacade = inject(AuthFacade);
  private modalService = inject(NgbModal);

  readonly users$ = input.required<Observable<KeycloakUser[]>>();

  faSort = 'bi-arrow-down-up';
  faSortUp = 'bi-arrow-up';
  faSortDown = 'bi-arrow-down';

  selectedUser!: KeycloakUser | null;
  filteredUsers$!: Observable<KeycloakUser[]>;
  usersOnPage$!: Observable<KeycloakUser[]>;
  page = 1;
  pageSize = 10;
  collectionSize = 0;

  filter = new FormControl('', { nonNullable: true });
  private pageSubject = new BehaviorSubject<number>(1);
  private sortSubject = new BehaviorSubject<{ field: string; direction: 'asc' | 'desc' | null }>({
    field: '',
    direction: null,
  });

  // Sorting state
  sortField = '';
  sortDirection: 'asc' | 'desc' | null = null;

  openRoleUpdateSlot = false;

  ngOnInit(): void {
    this.filteredUsers$ = combineLatest([
      this.filter.valueChanges.pipe(startWith('')),
      this.sortSubject.asObservable(),
    ]).pipe(
      switchMap(([text, sortConfig]) => {
        // Reset to first page when filter or sort changes
        this.page = 1;
        this.pageSubject.next(1);
        const term = text.toLowerCase();
        return this.users$().pipe(
          map(list => list || []),
          map(list => {
            // First filter
            let filteredList = list.filter(
              user =>
                user.firstName?.toLowerCase().includes(term) ||
                user.lastName?.toLowerCase().includes(term) ||
                user.email?.toLowerCase().includes(term) ||
                user.roles?.some(role => role.name.toLowerCase().includes(term))
            );

            // Then sort
            if (sortConfig.field && sortConfig.direction) {
              filteredList = this.sortUsers(filteredList, sortConfig.field, sortConfig.direction);
            }

            this.collectionSize = filteredList.length;
            return filteredList;
          })
        );
      })
    );

    this.usersOnPage$ = combineLatest([this.filteredUsers$, this.pageSubject.asObservable()]).pipe(
      map(([users, currentPage]) => {
        const startIndex = (currentPage - 1) * this.pageSize;
        const endIndex = currentPage * this.pageSize;
        return users.slice(startIndex, endIndex);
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

  private sortUsers(users: KeycloakUser[], field: string, direction: 'asc' | 'desc'): KeycloakUser[] {
    return [...users].sort((a, b) => {
      let valueA: string;
      let valueB: string;

      if (field === 'name') {
        valueA = this.getDisplayedName(a);
        valueB = this.getDisplayedName(b);
      } else if (field === 'email') {
        valueA = a.email ? a.email?.toLowerCase() : '';
        valueB = b.email ? b.email?.toLowerCase() : '';
      } else if (field === 'role') {
        valueA = a.roles?.map(role => role.name.toLowerCase()).join(', ') || '';
        valueB = b.roles?.map(role => role.name.toLowerCase()).join(', ') || '';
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

  /** Name as shown in the name column ("firstName lastName"), lower case for sorting. */
  private getDisplayedName(user: KeycloakUser): string {
    return `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim().toLowerCase();
  }

  triggerRoleUpdateSlot(user?: KeycloakUser) {
    this.openRoleUpdateSlot = !this.openRoleUpdateSlot;
    if (user) {
      this.selectedUser = user;
    }
  }

  /** Opens a modal dialog with the given template and sets the selected user. */
  open(content: TemplateRef<unknown>, user: KeycloakUser): void {
    this.selectedUser = user;
    this.modalService.open(content, { centered: true });
  }

  confirmUserDeletion(confirmed: boolean): void {
    if (confirmed && this.selectedUser?.id) {
      this.authFacade.deleteUser(this.selectedUser.id);
    }
    this.modalService.dismissAll();
  }

  confirmGDPRRequest(confirmed: boolean): void {
    if (confirmed && this.selectedUser?.id) {
      this.authFacade.sendGDPREmail(this.selectedUser);
    }
    this.modalService.dismissAll();
  }

  getSelectedUserName(): string {
    return this.selectedUser
      ? this.selectedUser.firstName && this.selectedUser.lastName
        ? `${this.selectedUser.firstName} ${this.selectedUser.lastName}`
        : `${this.selectedUser.username}`
      : '';
  }
}
