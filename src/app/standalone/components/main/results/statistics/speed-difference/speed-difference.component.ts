import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { RaceStatistics } from '../../../../../../models/statistics/races/race-statistics.model';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-statistics-speed-difference',
  standalone: true,
  templateUrl: './speed-difference.component.html',
  imports: [CommonModule, NgxChartsModule, TranslateModule],
})
export class SpeedDifferenceComponent implements OnInit {
  @Input() statistics$!: Observable<RaceStatistics[]>;

  speedDifferenceSeries!: { name: string; series: Array<{ name: string; value: number }> }[];
  private destroyRef = inject(DestroyRef);

  constructor(private translateService: TranslateService) {}

  ngOnInit(): void {
    this.speedDifferenceSeries = [
      {
        name: this.translateService.instant('statistics.speed-difference.first.title'),
        series: new Array<{ name: string; value: number }>(),
      },
      {
        name: this.translateService.instant('statistics.speed-difference.last.title'),
        series: new Array<{ name: string; value: number }>(),
      },
      {
        name: this.translateService.instant('statistics.speed-difference.average.title'),
        series: new Array<{ name: string; value: number }>(),
      },
    ];
    this.statistics$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(statistics => {
      statistics.forEach(statistic => {
        this.speedDifferenceSeries[0].series.push({
          name: statistic.year.toString(),
          value: statistic.speedDifferenceFirstSecond,
        });
        this.speedDifferenceSeries[1].series.push({
          name: statistic.year.toString(),
          value: statistic.speedDifferenceFirstLast,
        });
        this.speedDifferenceSeries[2].series.push({
          name: statistic.year.toString(),
          value: statistic.speedDifferenceFirstAverage,
        });
      });
    });
  }
}
