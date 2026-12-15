import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { filter, map, Observable, switchMap } from 'rxjs';
import { StatisticsFacade } from '../../../../../core/facades/statistics.facade';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { TeamStatistics } from '../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../models/teams/teams.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { TeamsStartingLineupComponent } from './teams-starting-lineup/teams-starting-lineup.component';

@Component({
  selector: 'app-teams',
  templateUrl: './teams.component.html',
  styleUrls: ['./teams.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, TranslatePipe, TeamsStartingLineupComponent, PageHeaderComponent, PageSectionComponent],
})
export class TeamsComponent implements OnInit {
  private statisticsFacade = inject(StatisticsFacade);
  private teamsFacade = inject(TeamsFacade);

  readonly raceCapacity = 20;

  teams$!: Observable<Team[]>;
  teamStatistics$!: Observable<TeamStatistics[]>;
  attendees$!: Observable<number>;
  startingPlaces$!: Observable<{ registered: number; free: number }>;

  constructor() {
    this.statisticsFacade.loadStatistics();
    this.teamsFacade.loadTeams();
  }

  ngOnInit(): void {
    this.teamStatistics$ = this.statisticsFacade.teamStatistics$;
    this.teams$ = this.teamStatistics$.pipe(
      filter(statistics => statistics.length > 0),
      switchMap(() => this.teamsFacade.teams$)
    );
    this.attendees$ = this.teams$.pipe(map(teams => teams.filter(team => team.registered === 'true').length));
    this.startingPlaces$ = this.attendees$.pipe(
      map(registered => ({ registered, free: this.raceCapacity - registered }))
    );
  }
}
