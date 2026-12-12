import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject, take, throwError, toArray } from 'rxjs';
import { MetricsService } from '../../../services/metrics/metrics.service';
import { loadMetrics, loadMetricsFail, loadMetricsSuccessful } from './metrics.actions';
import { MetricsEffects } from './metrics.effects';

describe('MetricsEffects', () => {
  it('should map a failure and still load metrics on the next request', done => {
    const actions$ = new ReplaySubject<Action>(1);
    const service = jasmine.createSpyObj<MetricsService>('MetricsService', ['getMetrics']);
    const error = new HttpErrorResponse({ status: 500 });
    const metrics = { raceRegistrationRequests: 4, raceRegistrationApprovals: 2, downloadsRegistrationFormular: 1 };
    service.getMetrics.and.returnValues(
      throwError(() => error),
      of(metrics)
    );
    TestBed.configureTestingModule({
      providers: [MetricsEffects, provideMockActions(() => actions$), { provide: MetricsService, useValue: service }],
    });

    TestBed.inject(MetricsEffects)
      .getMetricsList$.pipe(take(2), toArray())
      .subscribe(actions => {
        expect(actions).toEqual([loadMetricsFail({ error }), loadMetricsSuccessful({ metrics })]);
        done();
      });
    actions$.next(loadMetrics());
    actions$.next(loadMetrics());
  });
});
