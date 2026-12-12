import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject, take } from 'rxjs';
import { RacesFacade } from '../../../core/facades/races.facade';
import { Team } from '../../../models/teams/teams.model';
import { TeamsService } from '../../../services/teams/teams.service';
import { addTeamToRace } from '../races';
import { createTeamSuccessful } from './team.actions';
import { TeamEffects } from './team.effects';

describe('TeamEffects', () => {
  it('should add only registered new teams to the current race', done => {
    const actions$ = new ReplaySubject<Action>(1);
    const team: Team = { id: 't1', name: 'Team', club: '', registered: 'true' };
    TestBed.configureTestingModule({
      providers: [
        TeamEffects,
        provideMockActions(() => actions$),
        { provide: TeamsService, useValue: {} },
        { provide: RacesFacade, useValue: { currentRace$: of({ id: 'r1' }) } },
      ],
    });
    TestBed.inject(TeamEffects)
      .addTeamToRaceAfterCreation$.pipe(take(1))
      .subscribe(action => {
        expect(action).toEqual(addTeamToRace({ team, raceId: 'r1' }));
        done();
      });
    actions$.next(createTeamSuccessful({ team: { ...team, registered: 'false' } }));
    actions$.next(createTeamSuccessful({ team }));
  });
});
