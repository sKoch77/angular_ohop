import { createAction } from '@ngrx/store';
import { payload } from '../../../utils/ngrx-creators';
import { HttpError } from '../../../models/http-error/http-error.model';
import { Accommodations } from '../../../models/accommodations/accommodations.model';

export const loadAccommodations = createAction('[DB Event Action] Get List of Accommodations');

export const loadAccommodationsSuccessful = createAction(
  '[DB Event Action] Get List of Accommodations Successful',
  payload<{ accommodations: Accommodations[] }>()
);

export const loadAccommodationsFail = createAction(
  '[DB Event Action] Get List of Accommodations Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const createAccommodation = createAction(
  '[DB Event Action] Create Accommodation',
  payload<{ accommodation: Accommodations }>()
);

export const createAccommodationSuccessful = createAction(
  '[DB Event Action] Create Accommodation Successful',
  payload<{ accommodation: Accommodations }>()
);

export const createAccommodationFail = createAction(
  '[DB Event Action] Create Accommodation Fail',
  (props: { error: HttpError }) => ({ payload: { error: props.error } })
);

export const updateAccommodation = createAction(
  '[DB Event Action] Update Accommodation',
  payload<{ accommodation: Accommodations }>()
);

export const updateAccommodationSuccessful = createAction(
  '[DB Event Action] Update Accommodation Successful',
  payload<{ accommodation: Accommodations }>()
);

export const updateAccommodationFail = createAction(
  '[DB Event Action] Update Accommodation Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);

export const deleteAccommodation = createAction('[DB Event Action] Delete Accommodation', payload<{ id: string }>());

export const deleteAccommodationSuccessful = createAction(
  '[DB Event Action] Delete Accommodation Successful',
  payload<{ id: string }>()
);

export const deleteAccommodationFail = createAction(
  '[DB Event Action] Delete Accommodation Fail',
  (props: { error: HttpError }) => ({
    payload: { error: props.error },
  })
);
