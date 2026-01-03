import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RaceData, TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';

@Component({
  selector: 'app-statistics-most-wins',
  standalone: true,
  templateUrl: './most-wins.component.html',
  imports: [CommonModule, NgxChartsModule, TranslateModule],
})
export class MostWinsComponent implements OnInit {
  @Input() statistics$!: Observable<TeamStatistics[]>;
  @Input() teams!: Team[];

  wins = new Array<{ name: string; value: number }>();
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.statistics$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(statistics => {
      if (statistics) {
        statistics
          .filter(statistics => this.hasWins(statistics.places))
          .forEach(statistic => {
            this.wins.push({
              name: this.teams.find(t => t.id === statistic.teamId)?.name ?? statistic.teamId,
              value: this.numberOfWins(statistic.places),
            });
          });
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
