import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { ReplaySubject, take, toArray } from 'rxjs';
import { StatisticsService } from '../../../services/statistics/statistics.service';
import { loadRaceStatistics, loadStatistics, loadTeamStatistics } from './statistics.actions';
import { StatisticsEffects } from './statistics.effects';

describe('StatisticsEffects', () => {
  it('should load race and team statistics when all statistics are requested', done => {
    const actions$ = new ReplaySubject<Action>(1);
    TestBed.configureTestingModule({
      providers: [StatisticsEffects, provideMockActions(() => actions$), { provide: StatisticsService, useValue: {} }],
    });
    TestBed.inject(StatisticsEffects)
      .loadStatistics$.pipe(take(2), toArray())
      .subscribe(actions => {
        expect(actions).toEqual([loadRaceStatistics(), loadTeamStatistics()]);
        done();
      });
    actions$.next(loadStatistics());
  });
});
