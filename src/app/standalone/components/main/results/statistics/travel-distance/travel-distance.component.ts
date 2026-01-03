import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Observable } from 'rxjs';
import { TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-statistics-travel-distance',
  standalone: true,
  templateUrl: './travel-distance.component.html',
  imports: [CommonModule, NgxChartsModule, TranslateModule],
})
export class TravelDistanceComponent implements OnInit {
  @Input() statistics$!: Observable<TeamStatistics[]>;
  @Input() teams!: Team[];

  travelDistanceSeries = new Array<{ name: string; value: number }>();

  ngOnInit(): void {
    this.teams
      .map(team => {
        return { ...team, arrivalDistance: team.arrivalDistance ? team.arrivalDistance : 0 };
      })
      .sort((a, b) => b.arrivalDistance - a.arrivalDistance)
      .slice(0, 10) // Limit to top 10 teams
      .forEach(team => {
        this.travelDistanceSeries.push({
          name: team.name,
          value: team.arrivalDistance,
        });
      });
  }
}
