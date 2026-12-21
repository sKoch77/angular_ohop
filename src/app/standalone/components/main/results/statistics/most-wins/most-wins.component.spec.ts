import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideTranslateService } from '@ngx-translate/core';
import { BarVerticalComponent } from '@swimlane/ngx-charts';
import { BehaviorSubject } from 'rxjs';
import { RaceData, TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';
import { MostWinsComponent } from './most-wins.component';

describe('MostWinsComponent', () => {
  function teamStatistics(teamId: string, places: number[]): TeamStatistics {
    return {
      teamId,
      drivenDistance: 12,
      participation: places.length,
      averageRank: 2,
      bestRanking: { years: ['2024'], rank: '1' },
      places: places.map((place, index): RaceData => ({ place, averageSpeed: 10, year: `${2020 + index}` })),
    };
  }

  const teams: Team[] = [
    { id: 'a', name: 'Paddel Power', club: 'JKRV', registered: 'true' },
    { id: 'b', name: 'Wasserratten', club: 'TKV', registered: 'false' },
  ];

  let fixture: ComponentFixture<MostWinsComponent>;
  let statistics$: BehaviorSubject<TeamStatistics[]>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MostWinsComponent],
      providers: [provideTranslateService(), provideNoopAnimations()],
    }).compileComponents();

    statistics$ = new BehaviorSubject<TeamStatistics[]>([
      teamStatistics('a', [1, 2, 1]),
      teamStatistics('b', [3, 1]),
      teamStatistics('c', [2, 3]),
      teamStatistics('unknown', [1]),
    ]);
    fixture = TestBed.createComponent(MostWinsComponent);
    fixture.componentRef.setInput('statistics$', statistics$);
    fixture.componentRef.setInput('teams', teams);
  });

  function chart(): BarVerticalComponent | undefined {
    return fixture.debugElement.query(By.css('ngx-charts-bar-vertical'))?.componentInstance;
  }

  // The chart adds a label to every bar, so only name and value are compared
  function bars(): { name: string; value: number }[] | undefined {
    return chart()?.results.map(({ name, value }: { name: string; value: number }) => ({ name, value }));
  }

  it('should show the description', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('p')?.textContent).toBe('statistics.most-wins.description');
  });

  it('should show the number of wins of every team with at least one win', () => {
    fixture.detectChanges();

    expect(bars()).toEqual([
      { name: 'Paddel Power', value: 2 },
      { name: 'Wasserratten', value: 1 },
      { name: 'unknown', value: 1 },
    ]);
  });

  it('should label the axes', () => {
    fixture.detectChanges();

    expect(chart()?.xAxisLabel).toBe('statistics.most-wins.graph.team.label');
    expect(chart()?.yAxisLabel).toBe('statistics.most-wins.graph.wins.label');
  });

  it('should not show the chart when no team has won', () => {
    statistics$.next([teamStatistics('a', [2, 3])]);

    fixture.detectChanges();

    expect(chart()).toBeUndefined();
  });

  it('should replace the chart data when the statistics are emitted again', () => {
    statistics$.next([teamStatistics('a', [1])]);
    fixture.detectChanges();
    const previousResults = chart()?.results;

    statistics$.next([teamStatistics('b', [1, 1])]);
    fixture.detectChanges();

    expect(chart()?.results).not.toBe(previousResults);
    expect(bars()).toEqual([{ name: 'Wasserratten', value: 2 }]);
  });
});
