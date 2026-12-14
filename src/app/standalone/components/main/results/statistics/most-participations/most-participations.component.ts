import { Component, DestroyRef, inject, OnInit, ChangeDetectionStrategy, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-statistics-most-participations',
  templateUrl: './most-participations.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgxChartsModule, TranslatePipe],
})
export class MostParticipationsComponent implements OnInit {
  readonly statistics$ = input.required<Observable<TeamStatistics[]>>();
  readonly teams = input.required<Team[]>();

  participations = new Array<{ name: string; value: number }>();
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.statistics$()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(statistics => {
        if (statistics) {
          this.participations = [...statistics]
            .sort((a, b) => b.participation - a.participation)
            .slice(0, 10) // Limit to top 10 teams
            .map(statistic => ({
              name: this.teams().find(t => t.id === statistic.teamId)?.name ?? statistic.teamId,
              value: statistic.participation,
            }));
        }
      });
  }
}
