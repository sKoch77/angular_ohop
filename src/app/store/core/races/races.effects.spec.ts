import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject, take, throwError, toArray } from 'rxjs';
import { RacesService } from '../../../services/races/races.services';
import { loadRaces, loadRacesFail, loadRacesSuccessful } from './races.actions';
import { RacesEffects } from './races.effects';

describe('RacesEffects', () => {
  it('should map a failure and still load races on the next request', done => {
    const actions$ = new ReplaySubject<Action>(1);
    const service = jasmine.createSpyObj<RacesService>('RacesService', ['getRaceList']);
    const error = new HttpErrorResponse({ status: 500 });
    service.getRaceList.and.returnValues(
      throwError(() => error),
      of([])
    );
    TestBed.configureTestingModule({
      providers: [RacesEffects, provideMockActions(() => actions$), { provide: RacesService, useValue: service }],
    });
    TestBed.inject(RacesEffects)
      .getRaceList$.pipe(take(2), toArray())
      .subscribe(actions => {
        expect(actions).toEqual([loadRacesFail({ error }), loadRacesSuccessful({ races: [] })]);
        done();
      });
    actions$.next(loadRaces());
    actions$.next(loadRaces());
  });
});
