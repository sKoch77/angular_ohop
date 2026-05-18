import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { filter, map, Observable, switchMap } from 'rxjs';
import { RacesFacade } from '../../../../../core/facades/races.facade';
import { StatisticsFacade } from '../../../../../core/facades/statistics.facade';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { Race } from '../../../../../models/races/races.model';
import { TeamStatistics } from '../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../models/teams/teams.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { TeamsStartingLineupComponent } from './teams-starting-lineup/teams-starting-lineup.component';

@Component({
  selector: 'app-teams',
  standalone: true,
  templateUrl: './teams.component.html',
  styleUrls: ['./teams.component.scss'],
  imports: [CommonModule, TranslateModule, TeamsStartingLineupComponent, PageHeaderComponent, PageSectionComponent],
})
export class TeamsComponent implements OnInit {
  teams$!: Observable<Team[]>;
  teamStatistics$!: Observable<TeamStatistics[]>;
  currentRace$!: Observable<Race | undefined>;
  attendees$!: Observable<number>;

  constructor(
    private racesFacade: RacesFacade,
    private statisticsFacade: StatisticsFacade,
    private teamsFacade: TeamsFacade
  ) {
    this.statisticsFacade.loadStatistics();
    this.teamsFacade.loadTeams();
  }

  ngOnInit(): void {
    this.currentRace$ = this.racesFacade.currentRace$;
    this.teamStatistics$ = this.statisticsFacade.teamStatistics$;
    this.teams$ = this.teamStatistics$.pipe(
      filter(statistics => statistics.length > 0),
      switchMap(() => this.teamsFacade.teams$)
    );
    this.attendees$ = this.teams$.pipe(map(teams => teams.filter(team => team.registered === 'true').length));
  }
}
