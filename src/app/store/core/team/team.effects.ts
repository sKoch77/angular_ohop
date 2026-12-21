import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, mergeMap, filter, withLatestFrom } from 'rxjs/operators';
import { mapErrorToAction } from '../../../utils/operators';
import { TeamsService } from '../../../services/teams/teams.service';
import {
  createTeam,
  createTeamFail,
  createTeamSuccessful,
  deleteTeam,
  deleteTeamFail,
  deleteTeamSuccessful,
  loadTeams,
  loadTeamsFail,
  loadTeamsSuccessful,
  updateTeam,
  updateTeamFail,
  updateTeamSuccessful,
} from './team.actions';
import { successMessage } from '../messages';
import { addTeamToRace, addTeamToRaceSuccessful } from '../races';
import { RacesFacade } from '../../../core/facades/races.facade';

@Injectable()
export class TeamEffects {
  private actions$ = inject(Actions);
  private racesFacade = inject(RacesFacade);
  private teamsService = inject(TeamsService);

  getTeamList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadTeams),
      switchMap(() =>
        this.teamsService.getTeamsList().pipe(
          map(teams => loadTeamsSuccessful({ teams })),
          mapErrorToAction(loadTeamsFail)
        )
      )
    )
  );

  createTeam$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createTeam),
      map(data => data.payload),
      switchMap(payload =>
        this.teamsService.createTeam(payload.team).pipe(
          mergeMap(team => [createTeamSuccessful({ team }), successMessage({ message: 'teams.create.success' })]),
          mapErrorToAction(createTeamFail)
        )
      )
    )
  );

  addTeamToRaceAfterCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createTeamSuccessful),
      map(data => data.payload),
      filter(data => data.team?.registered === 'true'),
      withLatestFrom(this.racesFacade.currentRace$),
      filter(([, race]) => !!race),
      map(([payload, race]) => addTeamToRace({ team: payload.team, raceId: race!.id }))
    )
  );

  updateTeam$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateTeam),
      map(data => data.payload),
      switchMap(payload =>
        this.teamsService.updateTeam(payload.team).pipe(
          mergeMap(team => [updateTeamSuccessful({ team }), successMessage({ message: 'teams.update.success' })]),
          mapErrorToAction(updateTeamFail)
        )
      )
    )
  );

  addTeamToRace$ = createEffect(() =>
    this.actions$.pipe(
      ofType(addTeamToRace),
      map(data => data.payload),
      switchMap(payload =>
        this.teamsService.updateTeam(payload.team).pipe(
          mergeMap(team => [
            updateTeamSuccessful({ team }),
            addTeamToRaceSuccessful(payload),
            successMessage({ message: 'teams.update.success' }),
          ]),
          mapErrorToAction(updateTeamFail)
        )
      )
    )
  );

  deleteTeam$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteTeam),
      map(data => data.payload),
      switchMap(payload =>
        this.teamsService.deleteTeam(payload.id).pipe(
          mergeMap(() => [
            deleteTeamSuccessful({ id: payload.id }),
            successMessage({ message: 'teams.delete.success' }),
          ]),
          mapErrorToAction(deleteTeamFail)
        )
      )
    )
  );
}
