import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';

import { TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-team-places',
  templateUrl: './team-places.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxChartsModule, TranslateModule],
})
export class TeamPlacesComponent implements OnInit {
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
        this.onTeamSelected();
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
    if (!this.selectedTeamId || !this.teamStatistics?.length) return;

    // A team without statistics gets an empty chart instead of keeping the previous team's data
    const selectedTeamStats = this.teamStatistics.find(stats => stats.teamId === this.selectedTeamId);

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
