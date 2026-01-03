import { Component, OnInit, TemplateRef } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, map, startWith, switchMap } from 'rxjs';
import { CommonModule } from '@angular/common';
import { AuthFacade } from '../../../../../core/facades/auth.facade';
import { KeycloakUser } from '../../../../../models/keycloak/keycloak-user.interface';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbHighlight, NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { RoleUpdateComponent } from './role-update/role-update.component';
import { UserDeleteComponent } from './user-delete/user-delete.component';
import { GdprInformationComponent } from './gdpr-information/gdpr-information.component';

@Component({
  selector: 'app-users-management',
  standalone: true,
  templateUrl: './users-management.component.html',
  styleUrls: ['./users-management.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    TranslateModule,
    NgbHighlight,
    NgbPaginationModule,
    GdprInformationComponent,
    UserDeleteComponent,
    RoleUpdateComponent,
  ],
})
export class UsersManagementComponent implements OnInit {
  faSort = 'bi-arrow-down-up';
  faSortUp = 'bi-arrow-up';
  faSortDown = 'bi-arrow-down';

  users$!: Observable<KeycloakUser[]>;
  currentUser!: KeycloakUser;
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

  constructor(
    private authFacade: AuthFacade,
    private modalService: NgbModal
  ) {
    this.authFacade.loadKeycloakUsers();
  }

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
        return this.authFacade.getAllUsers().pipe(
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

  open(content: TemplateRef<unknown>, user: KeycloakUser): void {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' });
    this.currentUser = user;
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
        valueA = a.username?.toLowerCase() + ' ' + a.lastName?.toLowerCase();
        valueB = b.username?.toLowerCase() + ' ' + b.lastName?.toLowerCase();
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
}
