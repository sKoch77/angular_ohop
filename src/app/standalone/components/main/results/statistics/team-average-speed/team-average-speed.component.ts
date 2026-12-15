import { Component, ChangeDetectionStrategy, effect, input, untracked, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';

import { TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-team-average-speed',
  templateUrl: './team-average-speed.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, NgxChartsModule, TranslatePipe],
})
export class TeamAverageSpeedComponent {
  private translateService = inject(TranslateService);

  readonly teamStatistics = input.required<TeamStatistics[]>();
  readonly teams = input.required<Team[]>();
  selectedTeamId!: string;
  teamName!: string;
  chartData!: { name: string; series: Array<{ name: string; value: number }> }[];

  constructor() {
    // UC-004 BR-003: A change of the teams triggers a reaction instead of a change hook.
    effect(() => {
      this.teams();
      untracked(() => this.selectFirstTeam());
    });
  }

  private selectFirstTeam(): void {
    const teams = this.teams();
    if (teams && teams.length > 0 && !this.selectedTeamId) {
      this.selectedTeamId = teams[0].id;
      this.onTeamSelected();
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
    if (!this.selectedTeamId || !teamStatistics.length) return;

    // Find selected team statistics
    const selectedTeamStats = teamStatistics.find(stats => stats.teamId === this.selectedTeamId);
    if (!selectedTeamStats) return;

    const seriesData: { name: string; value: number }[] = [];

    if (selectedTeamStats.places) {
      selectedTeamStats.places.forEach(raceData => {
        seriesData.push({
          name: raceData.year,
          value: raceData.averageSpeed,
        });
      });
    }

    // Sort by race name if needed
    seriesData.sort((a, b) => a.name.localeCompare(b.name));

    // Create chart data
    this.chartData = [
      {
        name: this.translateService.instant('statistics.team-average-speed.label.title', { teamName: this.teamName }),
        series: seriesData,
      },
    ];
  }
}
