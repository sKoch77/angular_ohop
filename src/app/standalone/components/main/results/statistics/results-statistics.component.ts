import { Component, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { map, Observable } from 'rxjs';
import { RaceStatistics } from '../../../../../models/statistics/races/race-statistics.model';
import { StatisticsFacade } from '../../../../../core/facades/statistics.facade';
import { AverageSpeedComponent } from './average-speed/average-speed.component';
import { TeamStatistics } from '../../../../../models/statistics/teams/team-statistics.model';
import { MostWinsComponent } from './most-wins/most-wins.component';
import { MostParticipationsComponent } from './most-participations/most-participations.component';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { Team } from '../../../../../models/teams/teams.model';
import { GeneralNumbersComponent } from './general-numbers/general-numbers.component';
import { SpeedDifferenceComponent } from './speed-difference/speed-difference.component';
import { TravelDistanceComponent } from './travel-distance/travel-distance.component';
import { TeamAverageSpeedComponent } from './team-average-speed/team-average-speed.component';
import { TeamPlacesComponent } from './team-places/team-places.component';

@Component({
  selector: 'app-race-statistics',
  standalone: true,
  templateUrl: './results-statistics.component.html',
  styleUrls: ['./results-statistics.component.scss'],
  imports: [
    CommonModule,
    TranslateModule,
    AverageSpeedComponent,
    GeneralNumbersComponent,
    MostParticipationsComponent,
    MostWinsComponent,
    SpeedDifferenceComponent,
    TeamAverageSpeedComponent,
    TeamPlacesComponent,
    TravelDistanceComponent,
  ],
})
export class ResultsStatisticsComponent implements OnInit {
  raceStatistics$!: Observable<RaceStatistics[]>;
  teamStatistics$!: Observable<TeamStatistics[]>;
  teams$!: Observable<Team[]>;

  constructor(
    private statisticsFacade: StatisticsFacade,
    private teamsFacade: TeamsFacade
  ) {
    this.statisticsFacade.loadStatistics();
    this.teamsFacade.loadTeams();
  }

  ngOnInit(): void {
    this.raceStatistics$ = this.statisticsFacade.raceStatistics$.pipe(
      map(statistics => statistics.sort((a, b) => a.year - b.year))
    );
    this.teamStatistics$ = this.statisticsFacade.teamStatistics$;
    this.teams$ = this.teamsFacade.teams$;
  }
}
