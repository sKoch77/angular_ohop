import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideTranslateService } from '@ngx-translate/core';
import { BarVerticalComponent } from '@swimlane/ngx-charts';
import { BehaviorSubject } from 'rxjs';
import { TeamStatistics } from '../../../../../../models/statistics/teams/team-statistics.model';
import { Team } from '../../../../../../models/teams/teams.model';
import { MostParticipationsComponent } from './most-participations.component';

describe('MostParticipationsComponent', () => {
  function teamStatistics(teamId: string, participation: number): TeamStatistics {
    return {
      teamId,
      participation,
      drivenDistance: 12,
      averageRank: 2,
      bestRanking: { years: ['2024'], rank: '1' },
      places: [],
    };
  }

  function team(id: string): Team {
    return { id, name: `Team ${id}`, club: 'JKRV', registered: 'false' };
  }

  let fixture: ComponentFixture<MostParticipationsComponent>;
  let statistics$: BehaviorSubject<TeamStatistics[]>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MostParticipationsComponent],
      providers: [provideTranslateService(), provideNoopAnimations()],
    }).compileComponents();

    statistics$ = new BehaviorSubject<TeamStatistics[]>([
      teamStatistics('a', 3),
      teamStatistics('b', 7),
      teamStatistics('unknown', 5),
    ]);
    fixture = TestBed.createComponent(MostParticipationsComponent);
    fixture.componentRef.setInput('statistics$', statistics$);
    fixture.componentRef.setInput('teams', [team('a'), team('b')]);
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

    expect(fixture.nativeElement.querySelector('p')?.textContent).toBe('statistics.most-participations.description');
  });

  it('should show the participations per team sorted descending', () => {
    fixture.detectChanges();

    expect(bars()).toEqual([
      { name: 'Team b', value: 7 },
      { name: 'unknown', value: 5 },
      { name: 'Team a', value: 3 },
    ]);
  });

  it('should label the axes', () => {
    fixture.detectChanges();

    expect(chart()?.xAxisLabel).toBe('statistics.most-participations.graph.team.label');
    expect(chart()?.yAxisLabel).toBe('statistics.most-participations.graph.wins.label');
  });

  it('should limit the chart to the ten teams with the most participations', () => {
    const statistics = Array.from({ length: 12 }, (_, index) => teamStatistics(`t${index}`, index + 1));
    statistics$.next(statistics);

    fixture.detectChanges();

    expect(bars()?.map(bar => bar.value)).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
  });

  it('should not show the chart without statistics', () => {
    statistics$.next([]);

    fixture.detectChanges();

    expect(chart()).toBeUndefined();
  });

  it('should not reorder the emitted statistics array itself', () => {
    const statistics = statistics$.value;

    fixture.detectChanges();

    expect(statistics.map(statistic => statistic.teamId)).toEqual(['a', 'b', 'unknown']);
  });

  it('should replace the chart data when the statistics are emitted again', () => {
    fixture.detectChanges();
    const previousResults = chart()?.results;

    statistics$.next([teamStatistics('a', 4)]);
    fixture.detectChanges();

    expect(chart()?.results).not.toBe(previousResults);
    expect(bars()).toEqual([{ name: 'Team a', value: 4 }]);
  });
});
