import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideTranslateService } from '@ngx-translate/core';
import { LineChartComponent } from '@swimlane/ngx-charts';
import { BehaviorSubject } from 'rxjs';
import { RaceStatistics } from '../../../../../../models/statistics/races/race-statistics.model';
import { SpeedDifferenceComponent } from './speed-difference.component';

describe('SpeedDifferenceComponent', () => {
  function raceStatistics(year: number, firstSecond: number, firstLast: number, firstAverage: number): RaceStatistics {
    return {
      id: `statistics-${year}`,
      raceId: `race-${year}`,
      year,
      attendees: 40,
      distance: 12,
      averageSpeed: 10,
      speedFirst: 12,
      speedLast: 8,
      speedDifferenceFirstSecond: firstSecond,
      speedDifferenceFirstLast: firstLast,
      speedDifferenceFirstAverage: firstAverage,
    };
  }

  const statistics: RaceStatistics[] = [raceStatistics(2023, 0.3, 3.9, 1.6), raceStatistics(2024, 0.1, 3.7, 1.4)];

  let fixture: ComponentFixture<SpeedDifferenceComponent>;
  let statistics$: BehaviorSubject<RaceStatistics[]>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpeedDifferenceComponent],
      providers: [provideTranslateService(), provideNoopAnimations()],
    }).compileComponents();

    statistics$ = new BehaviorSubject<RaceStatistics[]>(statistics);
    fixture = TestBed.createComponent(SpeedDifferenceComponent);
    fixture.componentRef.setInput('statistics$', statistics$);
  });

  function chart(): LineChartComponent | undefined {
    return fixture.debugElement.query(By.css('ngx-charts-line-chart'))?.componentInstance;
  }

  it('should show the description', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('p')?.textContent).toBe('statistics.speed-difference.description');
  });

  it('should show the speed differences of the winner to second, last and average per year', () => {
    fixture.detectChanges();

    expect(chart()?.results).toEqual([
      {
        name: 'statistics.speed-difference.first.title',
        series: [
          { name: '2023', value: 0.3 },
          { name: '2024', value: 0.1 },
        ],
      },
      {
        name: 'statistics.speed-difference.last.title',
        series: [
          { name: '2023', value: 3.9 },
          { name: '2024', value: 3.7 },
        ],
      },
      {
        name: 'statistics.speed-difference.average.title',
        series: [
          { name: '2023', value: 1.6 },
          { name: '2024', value: 1.4 },
        ],
      },
    ]);
  });

  it('should label the axes', () => {
    fixture.detectChanges();

    expect(chart()?.xAxisLabel).toBe('statistics.average-speed.graph.year.label');
    expect(chart()?.yAxisLabel).toBe('statistics.speed-difference.graph.speed-difference.label');
  });

  it('should not show the chart without statistics', () => {
    statistics$.next([]);

    fixture.detectChanges();

    expect(chart()).toBeUndefined();
  });

  it('should replace the chart data when the statistics are emitted again', () => {
    fixture.detectChanges();
    const previousResults = chart()?.results;

    statistics$.next([raceStatistics(2025, 0.5, 4.1, 1.8)]);
    fixture.detectChanges();

    expect(chart()?.results).not.toBe(previousResults);
    expect(chart()?.results.map((line: { series: unknown[] }) => line.series)).toEqual([
      [{ name: '2025', value: 0.5 }],
      [{ name: '2025', value: 4.1 }],
      [{ name: '2025', value: 1.8 }],
    ]);
  });
});
