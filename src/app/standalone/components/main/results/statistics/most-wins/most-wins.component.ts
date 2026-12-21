import { Component, DestroyRef, inject, OnInit, ChangeDetectionStrategy, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RaceData, TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-statistics-most-wins',
  templateUrl: './most-wins.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgxChartsModule, TranslatePipe],
})
export class MostWinsComponent implements OnInit {
  readonly statistics$ = input.required<Observable<TeamStatistics[]>>();
  readonly teams = input.required<Team[]>();

  wins = new Array<{ name: string; value: number }>();
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.statistics$()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(statistics => {
        if (statistics) {
          this.wins = statistics
            .filter(statistics => this.hasWins(statistics.places))
            .map(statistic => ({
              name: this.teams().find(t => t.id === statistic.teamId)?.name ?? statistic.teamId,
              value: this.numberOfWins(statistic.places),
            }));
        }
      });
  }

  hasWins(places: Array<RaceData>): boolean {
    return places && places.some(place => place.place === 1);
  }

  numberOfWins(places: Array<RaceData>): number {
    return places.filter(place => place.place === 1).length;
  }
}
