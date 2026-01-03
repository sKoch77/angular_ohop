import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { RaceStatistics } from '../../../../../../models/statistics/races/race-statistics.model';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-statistics-average-speed',
  standalone: true,
  templateUrl: './average-speed.component.html',
  imports: [CommonModule, NgxChartsModule, TranslateModule],
})
export class AverageSpeedComponent implements OnInit {
  @Input() statistics$!: Observable<RaceStatistics[]>;

  speedSeries!: { name: string; series: Array<{ name: string; value: number }> }[];
  private destroyRef = inject(DestroyRef);

  constructor(private translateService: TranslateService) {}

  ngOnInit(): void {
    this.speedSeries = [
      {
        name: this.translateService.instant('statistics.average-speed.title'),
        series: new Array<{ name: string; value: number }>(),
      },
      {
        name: this.translateService.instant('statistics.average-speed.winner.title'),
        series: new Array<{ name: string; value: number }>(),
      },
      {
        name: this.translateService.instant('statistics.average-speed.last.title'),
        series: new Array<{ name: string; value: number }>(),
      },
    ];
    this.statistics$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(statistics => {
      statistics.forEach(statistic => {
        this.speedSeries[0].series.push({ name: statistic.year.toString(), value: statistic.averageSpeed });
        this.speedSeries[1].series.push({ name: statistic.year.toString(), value: statistic.speedFirst });
        this.speedSeries[2].series.push({ name: statistic.year.toString(), value: statistic.speedLast });
      });
    });
  }
}
