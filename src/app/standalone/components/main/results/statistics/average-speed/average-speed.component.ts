import { Component, DestroyRef, inject, OnInit, ChangeDetectionStrategy, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { RaceStatistics } from '../../../../../../models/statistics/races/race-statistics.model';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-statistics-average-speed',
  templateUrl: './average-speed.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgxChartsModule, TranslatePipe],
})
export class AverageSpeedComponent implements OnInit {
  readonly statistics$ = input.required<Observable<RaceStatistics[]>>();

  speedSeries!: { name: string; series: Array<{ name: string; value: number }> }[];
  private destroyRef = inject(DestroyRef);

  constructor(private translateService: TranslateService) {}

  ngOnInit(): void {
    this.speedSeries = this.createSpeedSeries([]);
    this.statistics$()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(statistics => {
        this.speedSeries = this.createSpeedSeries(statistics);
      });
  }

  private createSpeedSeries(
    statistics: RaceStatistics[]
  ): { name: string; series: Array<{ name: string; value: number }> }[] {
    return [
      {
        name: this.translateService.instant('statistics.average-speed.title'),
        series: statistics.map(statistic => ({ name: statistic.year.toString(), value: statistic.averageSpeed })),
      },
      {
        name: this.translateService.instant('statistics.average-speed.winner.title'),
        series: statistics.map(statistic => ({ name: statistic.year.toString(), value: statistic.speedFirst })),
      },
      {
        name: this.translateService.instant('statistics.average-speed.last.title'),
        series: statistics.map(statistic => ({ name: statistic.year.toString(), value: statistic.speedLast })),
      },
    ];
  }
}
