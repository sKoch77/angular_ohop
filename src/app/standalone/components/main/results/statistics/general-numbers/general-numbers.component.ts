import { Component, OnInit, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Team } from '../../../../../../models/teams/teams.model';
import { RaceStatistics } from '../../../../../../models/statistics/races/race-statistics.model';
import { RaceData, TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';

@Component({
  selector: 'app-statistics-general-numbers',
  templateUrl: './general-numbers.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgxChartsModule, TranslatePipe],
})
export class GeneralNumbersComponent implements OnInit {
  private translateService = inject(TranslateService);

  readonly raceStatistics = input.required<RaceStatistics[]>();
  readonly teamStatistics = input.required<TeamStatistics[]>();
  readonly teams = input.required<Team[]>();

  cardColor: string = '#2aa3c1';
  series = new Array<{ name: string; value: number }>();

  ngOnInit(): void {
    this.series = [
      {
        name: this.translateService.instant('statistics.general-numbers.card.races'),
        value: this.raceStatistics().length,
      },
      {
        name: this.translateService.instant('statistics.general-numbers.card.teams'),
        value: this.teams().length,
      },
      {
        name: this.translateService.instant('statistics.general-numbers.card.winners'),
        value: this.getNumberOfWinners(),
      },
      {
        name: this.translateService.instant('statistics.general-numbers.card.distance'),
        value: this.getTotalDistance(),
      },
    ];
  }

  getNumberOfWinners(): number {
    return this.teamStatistics().filter(stat => this.numberOfWins(stat.places) >= 1).length;
  }

  getTotalDistance(): number {
    return this.teamStatistics().reduce((total, stat) => total + stat.drivenDistance, 0);
  }

  numberOfWins(places: Array<RaceData>): number {
    return places.filter(place => place.place === 1).length;
  }
}
