import { Injectable, inject } from '@angular/core';
import {
  createAccommodation,
  createAccommodationFail,
  createAccommodationSuccessful,
  deleteAccommodation,
  deleteAccommodationFail,
  deleteAccommodationSuccessful,
  loadAccommodations,
  loadAccommodationsFail,
  loadAccommodationsSuccessful,
  updateAccommodation,
  updateAccommodationFail,
  updateAccommodationSuccessful,
} from './accommodations.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { AccommodationsService } from '../../../services/accommodations/accommodations.service';
import { map, mergeMap, switchMap } from 'rxjs';
import { mapErrorToAction } from '../../../utils/operators';
import { successMessage } from '../messages';

@Injectable()
export class AccommodationsEffects {
  private actions$ = inject(Actions);
  private accommodationsService = inject(AccommodationsService);

  getAccommodationsList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadAccommodations),
      switchMap(() =>
        this.accommodationsService.getAccommodationsList().pipe(
          map(accommodations => loadAccommodationsSuccessful({ accommodations })),
          mapErrorToAction(loadAccommodationsFail)
        )
      )
    )
  );

  createAccommodation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createAccommodation),
      map(data => data.payload),
      switchMap(payload =>
        this.accommodationsService.createAccommodation(payload.accommodation).pipe(
          mergeMap(accommodation => [
            createAccommodationSuccessful({ accommodation }),
            successMessage({ message: 'accommodations.create.success' }),
          ]),
          mapErrorToAction(createAccommodationFail)
        )
      )
    )
  );

  updateAccommodation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateAccommodation),
      map(data => data.payload),
      switchMap(payload =>
        this.accommodationsService.updateAccommodation(payload.accommodation).pipe(
          mergeMap(accommodation => [
            updateAccommodationSuccessful({ accommodation }),
            successMessage({ message: 'accommodations.update.success' }),
          ]),
          mapErrorToAction(updateAccommodationFail)
        )
      )
    )
  );

  deleteAccommodation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteAccommodation),
      map(data => data.payload),
      switchMap(payload =>
        this.accommodationsService.deleteAccommodation(payload.id).pipe(
          mergeMap(() => [
            deleteAccommodationSuccessful({ id: payload.id }),
            successMessage({ message: 'accommodations.delete.success' }),
          ]),
          mapErrorToAction(deleteAccommodationFail)
        )
      )
    )
  );
}
