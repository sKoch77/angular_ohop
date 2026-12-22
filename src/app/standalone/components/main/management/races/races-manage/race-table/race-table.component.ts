import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, TemplateRef, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { BehaviorSubject, combineLatest, filter, map, Observable, Subscription, take, tap } from 'rxjs';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { ResultFacade } from '../../../../../../../core/facades/result.facade';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { Race } from '../../../../../../../models/races/races.model';
import { Result } from '../../../../../../../models/results/results.model';
import { Team } from '../../../../../../../models/teams/teams.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { ManageTimeComponent } from './manage-time/manage-time.component';
import { RaceTableHeaderComponent } from './race-table-header/race-table-header.component';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-race-table',
  templateUrl: './race-table.component.html',
  styleUrls: ['./race-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    AsyncPipe,
    FormsModule,
    NgbPaginationModule,
    TranslatePipe,
    TranslateHtmlPipe,
    ManageTimeComponent,
    ConfirmDialogComponent,
    RaceTableHeaderComponent,
  ],
})
export class RaceTableComponent implements OnInit {
  private resultFacade = inject(ResultFacade);
  private teamFacade = inject(TeamsFacade);
  private racesFacade = inject(RacesFacade);
  private modalService = inject(NgbModal);
  private destroyRef = inject(DestroyRef);

  readonly currentRace = input.required<Race>();

  resultsOnPage$!: Observable<Result[]>;
  page = 1;
  pageSize = 10;
  collectionSize = 0;

  private pageSubject = new BehaviorSubject<number>(1);

  selectedTeam?: Team;
  selectedResult!: Result;
  private selectedTeamSubscription?: Subscription;
  attendees: number = 0;
  results$!: Observable<Result[]>;

  openTimeSlot = false;

  constructor() {
    this.teamFacade.loadTeams();
  }

  ngOnInit(): void {
    const currentRace = this.currentRace();
    if (currentRace) {
      this.results$ = this.resultFacade.results$(currentRace.id).pipe(
        map(results => [...results].sort((a, b) => this.calculateTime(a.time) - this.calculateTime(b.time))),
        tap(results => {
          this.attendees = results.length;
          this.collectionSize = results.length;
        })
      );

      this.resultsOnPage$ = combineLatest([this.results$, this.pageSubject.asObservable()]).pipe(
        map(([results, currentPage]) => {
          const startIndex = (currentPage - 1) * this.pageSize;
          const endIndex = currentPage * this.pageSize;
          return results.slice(startIndex, endIndex);
        })
      );
    }
  }

  calculateTime(time: string): number {
    const [hours, minutes, seconds] = time.split(':').map(Number);
    return hours * 3600 + minutes * 60 + seconds;
  }

  triggerTimeSlot(result?: Result) {
    this.openTimeSlot = !this.openTimeSlot;
    if (result) {
      this.selectedResult = result;
    }
  }

  open(content: TemplateRef<unknown>, result: Result): void {
    this.selectedResult = result;
    this.selectedTeam = undefined;
    this.selectedTeamSubscription?.unsubscribe();
    this.selectedTeamSubscription = this.teamFacade
      .getTeamById(result.teamId!)
      .pipe(
        filter((team): team is Team => !!team),
        take(1),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(team => (this.selectedTeam = team));
    this.modalService.open(content, { centered: true });
  }

  onPageChange(page: number) {
    this.pageSubject.next(page);
  }

  onPageSizeChange() {
    this.page = 1;
    this.pageSubject.next(1);
  }

  unassignSelectedTeam(confirmed: boolean): void {
    if (confirmed && this.selectedResult?.id && this.selectedTeam) {
      this.racesFacade.removeTeamFromRace(this.selectedTeam, this.selectedResult.id, this.currentRace().id);
    }
    this.modalService.dismissAll();
  }
}
