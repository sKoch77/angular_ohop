import { AsyncPipe, DecimalPipe, NgClass } from '@angular/common';
import { Component, OnInit, TemplateRef, ChangeDetectionStrategy, input, inject } from '@angular/core';

import { BehaviorSubject, combineLatest, map, Observable, startWith, switchMap } from 'rxjs';

import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbHighlight, NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { Team } from '../../../../../../../models/teams/teams.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { TeamUpdateComponent } from '../team-update/team-update.component';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-team-list',
  templateUrl: './team-list.component.html',
  styleUrls: ['./team-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    AsyncPipe,
    DecimalPipe,
    NgClass,
    ReactiveFormsModule,
    FormsModule,
    NgbHighlight,
    NgbPaginationModule,
    TranslatePipe,
    TranslateHtmlPipe,
    TeamUpdateComponent,
    ConfirmDialogComponent,
  ],
})
export class TeamListComponent implements OnInit {
  private modalService = inject(NgbModal);
  private teamsFacade = inject(TeamsFacade);

  readonly teams$ = input.required<Observable<Team[]>>();

  filteredTeams$!: Observable<Team[]>;
  teamsOnPage$!: Observable<Team[]>;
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
  selectedTeam?: Team;
  openUpdateSlot = false;

  ngOnInit(): void {
    this.filteredTeams$ = combineLatest([
      this.filter.valueChanges.pipe(startWith('')),
      this.sortSubject.asObservable(),
    ]).pipe(
      switchMap(([text, sortConfig]) => {
        // Reset to first page when filter or sort changes
        this.page = 1;
        this.pageSubject.next(1);
        const term = text.toLowerCase();
        return this.teams$().pipe(
          map(list => list || []),
          map(list => {
            // First filter
            let filteredList = list.filter(
              team => team.name?.toLowerCase().includes(term) || team.club?.toLowerCase().includes(term)
            );

            // Then sort
            if (sortConfig.field && sortConfig.direction) {
              filteredList = this.sortTeams(filteredList, sortConfig.field, sortConfig.direction);
            }

            this.collectionSize = filteredList.length;
            return filteredList;
          })
        );
      })
    );

    this.teamsOnPage$ = combineLatest([this.filteredTeams$, this.pageSubject.asObservable()]).pipe(
      map(([teams, currentPage]) => {
        const startIndex = (currentPage - 1) * this.pageSize;
        const endIndex = currentPage * this.pageSize;
        return teams.slice(startIndex, endIndex);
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

  open(content: TemplateRef<unknown>, team: Team): void {
    this.modalService.open(content, { centered: true });
    this.selectedTeam = team;
  }

  triggerUpdateSlot(team?: Team) {
    this.openUpdateSlot = !this.openUpdateSlot;
    this.selectedTeam = team;
  }

  private sortTeams(teams: Team[], field: string, direction: 'asc' | 'desc'): Team[] {
    return [...teams].sort((a, b) => {
      let valueA: string | number;
      let valueB: string | number;

      if (field === 'name') {
        valueA = a.name?.toLowerCase() || '';
        valueB = b.name?.toLowerCase() || '';
      } else if (field === 'club') {
        valueA = a.club?.toLowerCase() || '';
        valueB = b.club?.toLowerCase() || '';
      } else if (field === 'coefficient') {
        valueA = a.coefficient || 0;
        valueB = b.coefficient || 0;
      } else if (field === 'arrivalDistance') {
        valueA = a.arrivalDistance || 0;
        valueB = b.arrivalDistance || 0;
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

  confirmTeamDeletion(confirmed: boolean): void {
    if (confirmed && this.selectedTeam) {
      this.teamsFacade.deleteTeam(this.selectedTeam.id);
    }
    this.modalService.dismissAll();
  }
}
