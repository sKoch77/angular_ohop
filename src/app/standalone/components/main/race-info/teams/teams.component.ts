import { Component, OnInit } from '@angular/core';
import { filter, Observable, switchMap } from 'rxjs';
import { Team } from '../../../../../models/teams/teams.model';
import { TeamsStartingLineupComponent } from './teams-starting-lineup/teams-starting-lineup.component';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { StatisticsFacade } from '../../../../../core/facades/statistics.facade';
import { TeamStatistics } from '../../../../../models/statistics/teams/team-statistics.model';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-teams',
  standalone: true,
  templateUrl: './teams.component.html',
  imports: [CommonModule, TranslateModule, TeamsStartingLineupComponent],
})
export class TeamsComponent implements OnInit {
  teams$!: Observable<Team[]>;
  teamStatistics$!: Observable<TeamStatistics[]>;

  constructor(
    private statisticsFacade: StatisticsFacade,
    private teamsFacade: TeamsFacade
  ) {
    this.statisticsFacade.loadStatistics();
    this.teamsFacade.loadTeams();
  }

  ngOnInit(): void {
    this.teamStatistics$ = this.statisticsFacade.teamStatistics$;
    this.teams$ = this.teamStatistics$.pipe(filter(statistics => statistics.length > 0),switchMap(() =>this.teamsFacade.teams$));
  }
}

