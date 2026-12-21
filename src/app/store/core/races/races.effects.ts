import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { RacesService } from '../../../services/races/races.services';
import {
  loadRacesSuccessful,
  loadRacesFail,
  loadRaces,
  createRace,
  createRaceSuccessful,
  createRaceFail,
  updateRace,
  updateRaceSuccessful,
  updateRaceFail,
  deleteRace,
  deleteRaceSuccessful,
  deleteRaceFail,
} from './races.actions';
import { map, mergeMap, switchMap } from 'rxjs';
import { mapErrorToAction } from '../../../utils/operators';
import { successMessage } from '../messages';

@Injectable()
export class RacesEffects {
  private actions$ = inject(Actions);
  private racesService = inject(RacesService);

  getRaceList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadRaces),
      switchMap(() =>
        this.racesService.getRaceList().pipe(
          map(races => loadRacesSuccessful({ races })),
          mapErrorToAction(loadRacesFail)
        )
      )
    )
  );

  createRace$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createRace),
      map(data => data.payload),
      switchMap(payload =>
        this.racesService.createRace(payload.race).pipe(
          mergeMap(race => [createRaceSuccessful({ race }), successMessage({ message: 'races.create.success' })]),
          mapErrorToAction(createRaceFail)
        )
      )
    )
  );

  updateRace$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateRace),
      map(data => data.payload),
      switchMap(payload =>
        this.racesService.updateRace(payload.race).pipe(
          mergeMap(race => [updateRaceSuccessful({ race }), successMessage({ message: 'races.update.success' })]),
          mapErrorToAction(updateRaceFail)
        )
      )
    )
  );

  deleteRace$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteRace),
      map(data => data.payload),
      switchMap(payload =>
        this.racesService.deleteRace(payload.id).pipe(
          mergeMap(() => [
            deleteRaceSuccessful({ id: payload.id }),
            successMessage({ message: 'races.delete.success' }),
          ]),
          mapErrorToAction(deleteRaceFail)
        )
      )
    )
  );
}
