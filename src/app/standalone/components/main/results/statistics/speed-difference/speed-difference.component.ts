import { Component, DestroyRef, inject, OnInit, ChangeDetectionStrategy, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { RaceStatistics } from '../../../../../../models/statistics/races/race-statistics.model';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-statistics-speed-difference',
  templateUrl: './speed-difference.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgxChartsModule, TranslatePipe],
})
export class SpeedDifferenceComponent implements OnInit {
  readonly statistics$ = input.required<Observable<RaceStatistics[]>>();

  speedDifferenceSeries!: { name: string; series: Array<{ name: string; value: number }> }[];
  private destroyRef = inject(DestroyRef);

  constructor(private translateService: TranslateService) {}

  ngOnInit(): void {
    this.speedDifferenceSeries = this.createSpeedDifferenceSeries([]);
    this.statistics$()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(statistics => {
        this.speedDifferenceSeries = this.createSpeedDifferenceSeries(statistics);
      });
  }

  private createSpeedDifferenceSeries(
    statistics: RaceStatistics[]
  ): { name: string; series: Array<{ name: string; value: number }> }[] {
    return [
      {
        name: this.translateService.instant('statistics.speed-difference.first.title'),
        series: statistics.map(statistic => ({
          name: statistic.year.toString(),
          value: statistic.speedDifferenceFirstSecond,
        })),
      },
      {
        name: this.translateService.instant('statistics.speed-difference.last.title'),
        series: statistics.map(statistic => ({
          name: statistic.year.toString(),
          value: statistic.speedDifferenceFirstLast,
        })),
      },
      {
        name: this.translateService.instant('statistics.speed-difference.average.title'),
        series: statistics.map(statistic => ({
          name: statistic.year.toString(),
          value: statistic.speedDifferenceFirstAverage,
        })),
      },
    ];
  }
}
