import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject, take, toArray } from 'rxjs';
import { RacesService } from '../../../services/races/races.services';
import { updateTeam } from '../team';
import { successMessage } from '../messages';
import { removeTeamFromRace, removeTeamFromRaceSuccessful } from '../races';
import { loadResultsOfRace } from './results.actions';
import { ResultsEffects } from './results.effects';

describe('ResultsEffects', () => {
  it('should delete the result, refresh the race and unregister the team', done => {
    const actions$ = new ReplaySubject<Action>(1);
    const service = jasmine.createSpyObj<RacesService>('RacesService', ['deleteResult']);
    service.deleteResult.and.returnValue(of('result'));
    const team = { id: 'team', name: 'Team', club: '', registered: 'true' };
    TestBed.configureTestingModule({
      providers: [
        ResultsEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: RacesService, useValue: service },
      ],
    });
    TestBed.inject(ResultsEffects)
      .removeResultFromRace$.pipe(take(4), toArray())
      .subscribe(actions => {
        expect(service.deleteResult).toHaveBeenCalledOnceWith('result');
        expect(actions).toEqual([
          loadResultsOfRace({ id: 'race' }),
          removeTeamFromRaceSuccessful({ resultId: 'result' }),
          updateTeam({ team: { ...team, registered: 'false' } }),
          successMessage({ message: 'races.delete-time.success' }),
        ]);
        done();
      });
    actions$.next(removeTeamFromRace({ team, raceId: 'race', resultId: 'result' }));
  });
});
