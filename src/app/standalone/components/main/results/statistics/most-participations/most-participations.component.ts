import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-statistics-most-participations',
  standalone: true,
  templateUrl: './most-participations.component.html',
  imports: [CommonModule, NgxChartsModule, TranslateModule],
})
export class MostParticipationsComponent implements OnInit {
  @Input() statistics$!: Observable<TeamStatistics[]>;
  @Input() teams!: Team[];

  participations = new Array<{ name: string; value: number }>();
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.statistics$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(statistics => {
      if (statistics) {
        statistics
          .sort((a, b) => b.participation - a.participation)
          .slice(0, 10) // Limit to top 10 teams
          .forEach(statistic => {
            this.participations.push({
              name: this.teams.find(t => t.id === statistic.teamId)?.name ?? statistic.teamId,
              value: statistic.participation,
            });
          });
      }
    });
  }
}
