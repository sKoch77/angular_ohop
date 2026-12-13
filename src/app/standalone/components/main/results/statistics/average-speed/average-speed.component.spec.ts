import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideTranslateService } from '@ngx-translate/core';
import { LineChartComponent } from '@swimlane/ngx-charts';
import { BehaviorSubject } from 'rxjs';
import { RaceStatistics } from '../../../../../../models/statistics/races/race-statistics.model';
import { AverageSpeedComponent } from './average-speed.component';

describe('AverageSpeedComponent', () => {
  function raceStatistics(year: number, averageSpeed: number, speedFirst: number, speedLast: number): RaceStatistics {
    return {
      id: `statistics-${year}`,
      raceId: `race-${year}`,
      year,
      attendees: 40,
      distance: 12,
      averageSpeed,
      speedFirst,
      speedLast,
      speedDifferenceFirstSecond: 0.2,
      speedDifferenceFirstLast: 3,
      speedDifferenceFirstAverage: 1.5,
    };
  }

  const statistics: RaceStatistics[] = [raceStatistics(2023, 10.5, 12.1, 8.2), raceStatistics(2024, 11, 12.6, 8.9)];

  let fixture: ComponentFixture<AverageSpeedComponent>;
  let statistics$: BehaviorSubject<RaceStatistics[]>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AverageSpeedComponent],
      providers: [provideTranslateService(), provideNoopAnimations()],
    }).compileComponents();

    statistics$ = new BehaviorSubject<RaceStatistics[]>(statistics);
    fixture = TestBed.createComponent(AverageSpeedComponent);
    fixture.componentRef.setInput('statistics$', statistics$);
  });

  function chart(): LineChartComponent | undefined {
    return fixture.debugElement.query(By.css('ngx-charts-line-chart'))?.componentInstance;
  }

  it('should show the description', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('p')?.textContent).toBe('statistics.average-speed.description');
  });

  it('should show average, winner and last speed per year', () => {
    fixture.detectChanges();

    expect(chart()?.results).toEqual([
      {
        name: 'statistics.average-speed.title',
        series: [
          { name: '2023', value: 10.5 },
          { name: '2024', value: 11 },
        ],
      },
      {
        name: 'statistics.average-speed.winner.title',
        series: [
          { name: '2023', value: 12.1 },
          { name: '2024', value: 12.6 },
        ],
      },
      {
        name: 'statistics.average-speed.last.title',
        series: [
          { name: '2023', value: 8.2 },
          { name: '2024', value: 8.9 },
        ],
      },
    ]);
  });

  it('should label the axes', () => {
    fixture.detectChanges();

    expect(chart()?.xAxisLabel).toBe('statistics.average-speed.graph.year.label');
    expect(chart()?.yAxisLabel).toBe('statistics.average-speed.graph.velocity.label');
  });

  it('should not show the chart without statistics', () => {
    statistics$.next([]);

    fixture.detectChanges();

    expect(chart()).toBeUndefined();
  });

  it('should replace the chart data when the statistics are emitted again', () => {
    fixture.detectChanges();
    const previousResults = chart()?.results;

    statistics$.next([raceStatistics(2025, 11.5, 13, 9)]);
    fixture.detectChanges();

    expect(chart()?.results).not.toBe(previousResults);
    expect(chart()?.results.map((line: { series: unknown[] }) => line.series)).toEqual([
      [{ name: '2025', value: 11.5 }],
      [{ name: '2025', value: 13 }],
      [{ name: '2025', value: 9 }],
    ]);
  });
});
