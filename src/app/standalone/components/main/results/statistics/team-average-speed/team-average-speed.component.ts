import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { NgxChartsModule } from '@swimlane/ngx-charts';

import { TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-team-average-speed',
  templateUrl: './team-average-speed.component.html',
  standalone: true,
  imports: [CommonModule, MatFormFieldModule, MatSelectModule, FormsModule, NgxChartsModule, TranslateModule],
})
export class TeamAverageSpeedComponent implements OnInit {
  @Input() teamStatistics!: TeamStatistics[];
  @Input() teams!: Team[];
  selectedTeamId!: string;
  teamName!: string;
  chartData!: { name: string; series: Array<{ name: string; value: number }> }[];

  constructor(private translateService: TranslateService) {}

  ngOnInit(): void {
    if (this.teams && this.teams.length > 0) {
      // Select first team by default if none selected
      if (!this.selectedTeamId) {
        this.selectedTeamId = this.teams[0].id;
        this.updateChartData();
      }
    }
  }

  onTeamSelected(): void {
    if (this.selectedTeamId) {
      this.teamName = this.teams.find(team => team.id === this.selectedTeamId)?.name || '';
      this.updateChartData();
    }
  }

  updateChartData(): void {
    if (!this.selectedTeamId || !this.teamStatistics.length) return;

    // Find selected team statistics
    const selectedTeamStats = this.teamStatistics.find(stats => stats.teamId === this.selectedTeamId);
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
