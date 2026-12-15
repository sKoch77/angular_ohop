import { Component, OnInit, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';

import { TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-team-places',
  templateUrl: './team-places.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, NgxChartsModule, TranslatePipe],
})
export class TeamPlacesComponent implements OnInit {
  private translateService = inject(TranslateService);

  readonly teamStatistics = input.required<TeamStatistics[]>();
  readonly teams = input.required<Team[]>();
  selectedTeamId!: string;
  teamName!: string;
  chartData!: { name: string; series: Array<{ name: string; value: number }> }[];

  ngOnInit(): void {
    const teams = this.teams();
    if (teams && teams.length > 0) {
      // Select first team by default if none selected
      if (!this.selectedTeamId) {
        this.selectedTeamId = teams[0].id;
        this.onTeamSelected();
      }
    }
  }

  onTeamSelected(): void {
    if (this.selectedTeamId) {
      this.teamName = this.teams().find(team => team.id === this.selectedTeamId)?.name || '';
      this.updateChartData();
    }
  }

  updateChartData(): void {
    const teamStatistics = this.teamStatistics();
    if (!this.selectedTeamId || !teamStatistics?.length) return;

    // A team without statistics gets an empty chart instead of keeping the previous team's data
    const selectedTeamStats = teamStatistics.find(stats => stats.teamId === this.selectedTeamId);

    const seriesData: { name: string; value: number }[] = [];

    if (selectedTeamStats?.places) {
      selectedTeamStats.places.forEach(raceData => {
        seriesData.push({
          name: raceData.year,
          value: raceData.place,
        });
      });
    }

    // Sort by race name if needed
    seriesData.sort((a, b) => a.name.localeCompare(b.name));

    // Create chart data
    this.chartData = [
      {
        name: this.translateService.instant('statistics.team-places.label.title', { teamName: this.teamName }),
        series: seriesData,
      },
    ];
  }
}
