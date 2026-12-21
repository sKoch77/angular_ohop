import { Injectable, inject } from '@angular/core';
import { concatLatestFrom } from '@ngrx/operators';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { RacesService } from '../../../services/races/races.services';
import { filter, map, mergeMap, switchMap } from 'rxjs';
import { mapErrorToAction } from '../../../utils/operators';
import {
  loadResultsOfRace,
  setResultOfRaceSuccessful,
  loadResultsOfRaceSuccessful,
  loadResultsOfRaceFail,
  setResultOfRaceFail,
  setResultOfRace,
} from './results.actions';
import { successMessage } from '../messages';
import {
  addTeamToRaceSuccessful,
  getCurrentRace,
  removeTeamFromCurrentRace,
  removeTeamFromCurrentRaceFail,
  removeTeamFromCurrentRaceSuccessful,
  removeTeamFromRace,
  removeTeamFromRaceFail,
  removeTeamFromRaceSuccessful,
} from '../races';
import { RaceState } from '../races/races.reducer';
import { ResultState } from './results.reducer';
import { select, Store } from '@ngrx/store';
import { getAllResultsOfRace } from './results.seletors';
import { deleteTeam, getTeamByName, updateTeam } from '../team';
import { TeamState } from '../team/team.reducer';

@Injectable()
export class ResultsEffects {
  private actions$ = inject(Actions);
  private racesService = inject(RacesService);
  private store = inject<Store<{ races: RaceState; results: ResultState; teams: TeamState }>>(Store);

  getResultsOfRace$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadResultsOfRace, setResultOfRaceSuccessful),
      switchMap(data =>
        this.racesService.getRace(data.payload.id).pipe(
          map(results => loadResultsOfRaceSuccessful({ results: results })),
          mapErrorToAction(loadResultsOfRaceFail)
        )
      )
    )
  );

  addResultToRace$ = createEffect(() =>
    this.actions$.pipe(
      ofType(addTeamToRaceSuccessful),
      map(data => data.payload),
      concatLatestFrom(() => this.store.pipe(select(getCurrentRace))),
      mergeMap(([payload, currentRace]) =>
        this.racesService
          .addResult({
            raceId: payload.raceId ? payload.raceId : (currentRace?.id ?? ''),
            teamId: payload.team.id,
            teamName: payload.team.name,
            time: '00:00:00', // Default time, can be adjusted
          })
          .pipe(
            mergeMap(() => [
              setResultOfRaceSuccessful({ id: payload.raceId ? payload.raceId : (currentRace?.id ?? '') }),
              successMessage({ message: 'races.change-time.success' }),
            ]),
            mapErrorToAction(setResultOfRaceFail)
          )
      )
    )
  );

  removeResultFromRace$ = createEffect(() =>
    this.actions$.pipe(
      ofType(removeTeamFromRace),
      switchMap(({ payload }) =>
        this.racesService.deleteResult(payload.resultId).pipe(
          mergeMap(() => [
            loadResultsOfRace({ id: payload.raceId }),
            removeTeamFromRaceSuccessful({ resultId: payload.resultId }),
            updateTeam({ team: { ...payload.team, registered: 'false' } }),
            successMessage({ message: 'races.delete-time.success' }),
          ]),
          mapErrorToAction(removeTeamFromRaceFail)
        )
      )
    )
  );

  removeResultFromCurrentRace$ = createEffect(() =>
    this.actions$.pipe(
      ofType(removeTeamFromCurrentRace),
      concatLatestFrom(data => [
        this.store.pipe(select(getCurrentRace)),
        this.store.pipe(select(getTeamByName(data.payload.teamName))),
      ]),
      map(([data, race, team]) => ({ raceId: race?.id, team: team, teamDeletion: data.payload.teamDeletion })),
      switchMap(payload =>
        this.store.pipe(select(getAllResultsOfRace(payload.raceId!))).pipe(
          map(results => results.find(result => payload.team && result.teamId === payload.team.id)),
          filter((result): result is NonNullable<typeof result> => !!result),
          switchMap(result =>
            this.racesService.deleteResult(result?.id ?? '').pipe(
              mergeMap(() =>
                payload.teamDeletion && payload.team
                  ? [
                      loadResultsOfRace({ id: payload.raceId ?? '' }),
                      removeTeamFromCurrentRaceSuccessful({ resultId: result?.id ?? '' }),
                      successMessage({ message: 'races.delete-time.success' }),
                      deleteTeam({ id: payload.team.id }),
                    ]
                  : [
                      loadResultsOfRace({ id: payload.raceId ?? '' }),
                      removeTeamFromCurrentRaceSuccessful({ resultId: result?.id ?? '' }),
                      successMessage({ message: 'races.delete-time.success' }),
                    ]
              ),
              mapErrorToAction(removeTeamFromCurrentRaceFail)
            )
          )
        )
      )
    )
  );

  changeResultOfRace$ = createEffect(() =>
    this.actions$.pipe(
      ofType(setResultOfRace),
      filter(data => !!data.payload.result.id),
      switchMap(({ payload }) =>
        this.racesService.updateResult(payload.result).pipe(
          mergeMap(() => [
            setResultOfRaceSuccessful({ id: payload.result.raceId }),
            successMessage({ message: 'races.change-time.success' }),
          ]),
          mapErrorToAction(setResultOfRaceFail)
        )
      )
    )
  );
}
