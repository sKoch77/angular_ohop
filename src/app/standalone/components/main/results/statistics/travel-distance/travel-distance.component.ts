import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Team } from '../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-statistics-travel-distance',
  templateUrl: './travel-distance.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgxChartsModule, TranslateModule],
})
export class TravelDistanceComponent implements OnInit {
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
