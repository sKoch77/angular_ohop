import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { map, Observable } from 'rxjs';
import { StatisticsFacade } from '../../../../../core/facades/statistics.facade';
import { TeamsFacade } from '../../../../../core/facades/teams.facade';
import { RaceStatistics } from '../../../../../models/statistics/races/race-statistics.model';
import { TeamStatistics } from '../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../models/teams/teams.model';
import { PageHeaderComponent } from '../../../general/page-header/page-header.component';
import { PageSectionComponent } from '../../../general/page-section/page-section.component';
import { AverageSpeedComponent } from './average-speed/average-speed.component';
import { GeneralNumbersComponent } from './general-numbers/general-numbers.component';
import { MostParticipationsComponent } from './most-participations/most-participations.component';
import { MostWinsComponent } from './most-wins/most-wins.component';
import { SpeedDifferenceComponent } from './speed-difference/speed-difference.component';
import { TeamAverageSpeedComponent } from './team-average-speed/team-average-speed.component';
import { TeamPlacesComponent } from './team-places/team-places.component';
import { TravelDistanceComponent } from './travel-distance/travel-distance.component';

@Component({
  selector: 'app-race-statistics',
  templateUrl: './results-statistics.component.html',
  styleUrls: ['./results-statistics.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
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
    PageHeaderComponent,
    PageSectionComponent,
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
      map(statistics => [...statistics].sort((a, b) => a.year - b.year))
    );
    this.teamStatistics$ = this.statisticsFacade.teamStatistics$;
    this.teams$ = this.teamsFacade.teams$;
  }
}
