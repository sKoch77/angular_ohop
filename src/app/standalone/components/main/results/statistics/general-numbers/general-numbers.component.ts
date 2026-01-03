import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Team } from '../../../../../../models/teams/teams.model';
import { RaceStatistics } from '../../../../../../models/statistics/races/race-statistics.model';
import { RaceData, TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';

@Component({
  selector: 'app-statistics-general-numbers',
  standalone: true,
  templateUrl: './general-numbers.component.html',
  imports: [CommonModule, NgxChartsModule, TranslateModule],
})
export class GeneralNumbersComponent implements OnInit {
  @Input() raceStatistics!: RaceStatistics[];
  @Input() teamStatistics!: TeamStatistics[];
  @Input() teams!: Team[];

  cardColor: string = '#2aa3c1';
  series = new Array<{ name: string; value: number }>();

  constructor(private translateService: TranslateService) {}

  ngOnInit(): void {
    this.series = [
      {
        name: this.translateService.instant('statistics.general-numbers.card.races'),
        value: this.raceStatistics.length,
      },
      {
        name: this.translateService.instant('statistics.general-numbers.card.teams'),
        value: this.teams.length,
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
    return this.teamStatistics.filter(stat => this.numberOfWins(stat.places) >= 1).length;
  }

  getTotalDistance(): number {
    return this.teamStatistics.reduce((total, stat) => total + stat.drivenDistance, 0);
  }

  numberOfWins(places: Array<RaceData>): number {
    return places.filter(place => place.place === 1).length;
  }
}
