import { Component, Input, OnInit, TemplateRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { BehaviorSubject, combineLatest, map, Observable, tap } from 'rxjs';
import { Team } from '../../../../../../../models/teams/teams.model';
import { CommonModule } from '@angular/common';
import { NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { ManageTimeComponent } from './manage-time/manage-time.component';
import { UnassignTeamComponent } from './unassign-team/unassign-team.component';
import { ResultFacade } from '../../../../../../../core/facades/result.facade';
import { Result } from '../../../../../../../models/results/results.model';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { FormControl, FormsModule } from '@angular/forms';
import { Race } from '../../../../../../../models/races/races.model';

@Component({
  selector: 'app-race-table',
  standalone: true,
  templateUrl: './race-table.component.html',
  styleUrls: ['./race-table.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    NgbPaginationModule,
    TranslateModule,
    ManageTimeComponent,
    UnassignTeamComponent,
  ],
})
export class RaceTableComponent implements OnInit {
  @Input() currentRace!: Race;

  resultsOnPage$!: Observable<Result[]>;
  page = 1;
  pageSize = 10;
  collectionSize = 0;

  filter = new FormControl('', { nonNullable: true });
  private pageSubject = new BehaviorSubject<number>(1);

  selectedTeam$!: Observable<Team | undefined>;
  selectedResult!: Result;
  attendees: number = 0;
  results!: Result[];
  results$!: Observable<Result[]>;

  constructor(
    private resultFacade: ResultFacade,
    private teamFacade: TeamsFacade,
    private modalService: NgbModal
  ) {}

  ngOnInit(): void {
    this.results$ = this.resultFacade.results$(this.currentRace.id).pipe(
      map(results => results.sort((a, b) => this.calculateTime(a.time) - this.calculateTime(b.time))),
      tap(results => (this.attendees = results.length))
    );

    this.resultsOnPage$ = combineLatest([this.results$, this.pageSubject.asObservable()]).pipe(
      map(([results, currentPage]) => {
        const startIndex = (currentPage - 1) * this.pageSize;
        const endIndex = currentPage * this.pageSize;
        return results.slice(startIndex, endIndex);
      })
    );
  }

  sortEntries(): void {
    this.results$ = this.results$.pipe(
      map(entries => entries.sort((a, b) => this.calculateTime(a.time) - this.calculateTime(b.time)))
    );
  }

  calculateTime(time: string): number {
    const [hours, minutes, seconds] = time.split(':').map(Number);
    return hours * 3600 + minutes * 60 + seconds;
  }

  open(content: TemplateRef<unknown>, result: Result): void {
    this.selectedResult = result;
    this.selectedTeam$ = this.teamFacade.getTeamById(result.teamId!);
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
  }

  onPageChange(page: number) {
    this.pageSubject.next(page);
  }

  onPageSizeChange() {
    this.page = 1;
    this.pageSubject.next(1);
  }
}
