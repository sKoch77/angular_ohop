import { Component, OnInit, TemplateRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TeamCreateComponent } from './teams-manage/team-create/team-create.component';
import { Team } from '../../../../../models/teams/teams.model';
import { BehaviorSubject, combineLatest, map, Observable, startWith, switchMap } from 'rxjs';
import { NgbHighlight, NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TeamUpdateComponent } from './teams-manage/team-update/team-update.component';
import { TeamDeleteComponent } from './teams-manage/team-delete/team-delete.component';

@Component({
  selector: 'app-teams-management',
  standalone: true,
  templateUrl: './teams-management.component.html',
  styleUrls: ['./teams-management.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    NgbHighlight,
    NgbPaginationModule,
    TeamCreateComponent,
    TeamDeleteComponent,
    TeamUpdateComponent,
  ],
})
export class TeamsManagementComponent implements OnInit {
  faSort = 'bi-arrow-down-up';
  faSortUp = 'bi-arrow-up';
  faSortDown = 'bi-arrow-down';
  createTeamsVisible: boolean = false;

  selectedTeam!: Team;
  filteredTeams$!: Observable<Team[]>;
  teamsOnPage$!: Observable<Team[]>;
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
    private teamsFacade: TeamsFacade,
    private modalService: NgbModal
  ) {
    // Load teams when the component is initialized
    this.teamsFacade.loadTeams();
  }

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
        return this.teamsFacade.teams$.pipe(
          map(list => list || []),
          map(list => {
            // First filter
            let filteredList = list.filter(
              team =>
                team.name?.toLowerCase().includes(term) ||
                team.club?.toLowerCase().includes(term) ||
                team.contact?.toLowerCase().includes(term)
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

  toggleCreateTeamsComponent(): void {
    this.createTeamsVisible = !this.createTeamsVisible;
  }

  open(content: TemplateRef<unknown>, team: Team): void {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
    this.selectedTeam = team;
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
      } else if (field === 'contact') {
        valueA = a.contact?.toLowerCase() || '';
        valueB = b.contact?.toLowerCase() || '';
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
}
